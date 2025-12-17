import React from 'react';

const EventPageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="animate-fade-in pb-20">
        {children}
    </div>
);

export default EventPageWrapper;
