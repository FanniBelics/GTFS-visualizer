import React from 'react';
import { createRoot } from 'react-dom/client';

console.log('React application is starting...');

const e = React.createElement;
const root = createRoot(document.getElementById('appBody'));

function App() {
    return e('div', null,
        e('h1', null, 'Hello, World!'),
        e('p', null, 'Welcome to the React application.')
    );
}

root.render(e(App));