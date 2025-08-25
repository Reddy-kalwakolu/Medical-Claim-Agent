// File: frontend/src/components/BubbleBackground.jsx (c:/Users/Kcpre/OneDrive/Desktop/Erisa_Agent/frontend/src/components/BubbleBackground.jsx)
import React, { useEffect } from 'react';

const BubbleBackground = () => {
    useEffect(() => {
        const bubbleContainer = document.getElementById('bubble-container');
        if (!bubbleContainer || bubbleContainer.children.length > 0) return;

        const numberOfBubbles = 25;
        const gradients = [
            'radial-gradient(circle at 30% 30%, #a7f3d0, #6ee7b7 90%)',
            'radial-gradient(circle at 70% 70%, #bfdbfe, #93c5fd 90%)',
            'radial-gradient(circle at 60% 30%, #ddd6fe, #c4b5fd 90%)',
            'radial-gradient(circle at 30% 70%, #fef3c7, #fde68a 90%)'
        ];

        for (let i = 0; i < numberOfBubbles; i++) {
            const bubble = document.createElement('div');
            bubble.className = 'bubble fixed bottom-[-200px] rounded-full';
            
            const size = Math.random() * 120 + 30;
            const left = Math.random() * 100;
            const animationDuration = Math.random() * 20 + 15;
            const animationDelay = Math.random() * 20;
            const xDrift = (Math.random() - 0.5) * 100;
            const gradient = gradients[Math.floor(Math.random() * gradients.length)];

            bubble.style.width = `${size}px`;
            bubble.style.height = `${size}px`;
            bubble.style.left = `${left}%`;
            bubble.style.animationDuration = `${animationDuration}s`;
            bubble.style.animationDelay = `${animationDelay}s`;
            bubble.style.setProperty('--x-drift', xDrift);
            bubble.style.backgroundImage = gradient;
            bubble.classList.add('animate-floatUp'); // Add class to trigger animation from CSS

            bubbleContainer.appendChild(bubble);
        }
    }, []);

    return <div id="bubble-container" className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none"></div>;
};

export default BubbleBackground;