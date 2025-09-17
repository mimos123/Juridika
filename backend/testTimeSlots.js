require('dotenv').config();
const mongoose = require('mongoose');
const Avocat = require('./Model/Avocat');

// Helper functions (copied from rendezVousController.js)
function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

// Generate slots for a given day (updated logic)
async function generateSlots(avocatId, day) {
  const avocat = await Avocat.findById(avocatId);
  if (!avocat || !avocat.workingHours) return [];

  // Find all working periods for the specific day (supports multiple shifts per day)
  const workingPeriods = avocat.workingHours.filter(
    wh => wh.day.toLowerCase() === day.toLowerCase()
  );
  
  if (workingPeriods.length === 0) return [];

  const slots = [];
  
  console.log(`🕐 Generating slots for ${day}:`, {
    avocatId,
    lawyerName: avocat.fullName,
    workingPeriods: workingPeriods.map(wp => `${wp.start} - ${wp.end}`)
  });
  
  // Generate slots for each working period
  workingPeriods.forEach((workingPeriod, periodIndex) => {
    const startMinutes = timeToMinutes(workingPeriod.start);
    const endMinutes = timeToMinutes(workingPeriod.end);
    
    console.log(`📅 Period ${periodIndex + 1}: ${workingPeriod.start} - ${workingPeriod.end} (${startMinutes}-${endMinutes} minutes)`);
    
    // Generate 30-minute slots for this period
    for (let time = startMinutes; time + 30 <= endMinutes; time += 30) {
      const startTime = minutesToTime(time);
      const endTime = minutesToTime(time + 30);
      
      slots.push({
        startTime,
        endTime,
        period: periodIndex + 1
      });
      
      console.log(`  ⏰ Generated slot: ${startTime} - ${endTime}`);
    }
  });

  // Sort slots by start time
  slots.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  console.log(`✅ Total slots generated: ${slots.length}`);
  return slots;
}

async function testTimeSlots() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Get lawyers with different working hour patterns
    const lawyers = await Avocat.find({}).limit(4);
    
    for (const lawyer of lawyers) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`Testing time slots for: ${lawyer.fullName}`);
      console.log(`${'='.repeat(60)}`);
      
      // Test Monday slots for this lawyer
      const mondaySlots = await generateSlots(lawyer._id, 'Monday');
      
      console.log(`\n📋 Summary for ${lawyer.fullName}:`);
      console.log(`   Working Hours: ${lawyer.workingHours.filter(wh => wh.day === 'Monday').map(wh => `${wh.start}-${wh.end}`).join(', ')}`);
      console.log(`   Monday Slots Generated: ${mondaySlots.length}`);
      console.log(`   First Slot: ${mondaySlots[0]?.startTime || 'None'}`);
      console.log(`   Last Slot: ${mondaySlots[mondaySlots.length - 1]?.endTime || 'None'}`);
      
      // Special check for split shift lawyers
      const mondayPeriods = lawyer.workingHours.filter(wh => wh.day === 'Monday');
      if (mondayPeriods.length > 1) {
        console.log(`   🔄 Split Shift Detected: ${mondayPeriods.length} periods`);
        mondayPeriods.forEach((period, index) => {
          const periodSlots = mondaySlots.filter(slot => slot.period === index + 1);
          console.log(`     Period ${index + 1} (${period.start}-${period.end}): ${periodSlots.length} slots`);
        });
      }
    }

  } catch (error) {
    console.error('Error testing time slots:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

// Run the test
testTimeSlots();