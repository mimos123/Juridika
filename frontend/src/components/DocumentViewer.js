import React, { useState } from 'react';

const DocumentViewer = ({ documentUrl, fileName = 'document' }) => {
    const [isLoading, setIsLoading] = useState(false);

    const getFileExtension = (url) => {
        if (!url) return 'unknown';
        const extension = url.split('.').pop().toLowerCase();
        return extension;
    };

    const getFileType = (url) => {
        const extension = getFileExtension(url);
        if (['pdf'].includes(extension)) return 'PDF';
        if (['jpg', 'jpeg', 'png'].includes(extension)) return 'Image';
        return 'Document';
    };

    const downloadDocument = async () => {
        if (!documentUrl) return;
        
        setIsLoading(true);
        try {
            const response = await fetch(documentUrl);
            const blob = await response.blob();
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `${fileName}.${getFileExtension(documentUrl)}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
        } catch (error) {
            console.error('Error downloading document:', error);
            alert('Error downloading document');
        } finally {
            setIsLoading(false);
        }
    };

    const viewDocument = () => {
        if (documentUrl) {
            window.open(documentUrl, '_blank');
        }
    };

    if (!documentUrl) {
        return (
            <div className="text-gray-500 text-sm">
                No document uploaded
            </div>
        );
    }

    const fileType = getFileType(documentUrl);
    const isImage = fileType === 'Image';

    return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            {isImage && (
                <div className="mb-4">
                    <img 
                        src={documentUrl} 
                        alt="Verification Document" 
                        className="w-full max-w-md mx-auto rounded-lg shadow-sm"
                        style={{ maxHeight: '300px', objectFit: 'contain' }}
                    />
                </div>
            )}
            
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    {/* File Icon */}
                    <div className="flex-shrink-0">
                        {fileType === 'PDF' ? (
                            <svg className="h-8 w-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                            </svg>
                        ) : (
                            <svg className="h-8 w-8 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                            </svg>
                        )}
                    </div>
                    
                    <div>
                        <p className="text-sm font-medium text-gray-900">{fileName}</p>
                        <p className="text-xs text-gray-500">{fileType} Document</p>
                    </div>
                </div>
                
                <div className="flex space-x-2">
                    {/* View Button */}
                    <button
                        onClick={viewDocument}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-xs leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View
                    </button>
                    
                    {/* Download Button */}
                    <button
                        onClick={downloadDocument}
                        disabled={isLoading}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-xs leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                        <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-4-4m4 4l4-4m-4-4V3" />
                        </svg>
                        {isLoading ? 'Downloading...' : 'Download'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DocumentViewer;
