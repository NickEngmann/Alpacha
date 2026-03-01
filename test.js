const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

// Read the HTML file
const htmlPath = path.join(__dirname, 'platforms', 'android', 'assets', 'www', 'spec', 'runner.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

// Create a DOM environment
const dom = new JSDOM(htmlContent, {
    url: 'http://localhost/',
    runScripts: 'outside-only',
    resources: 'usable'
});

const { window } = dom;
const { document } = window;

// Global variables that Cordova expects
window.cordova = {
    platformId: 'android',
    version: '12.0.0'
};

// Mock the device plugin
window.device = {
    platform: 'Android',
    version: '11',
    model: 'Test Device',
    manufacturer: 'Test Manufacturer',
    isVirtual: false,
    serial: 'TEST123'
};

// Mock navigator
window.navigator = {
    userAgent: 'Mozilla/5.0 (Linux; Android 11; Test Device) AppleWebKit/537.36'
};

// Mock localStorage
window.localStorage = {
    _data: {},
    getItem: function(key) { return this._data[key] || null; },
    setItem: function(key, value) { this._data[key] = value; },
    removeItem: function(key) { delete this._data[key]; },
    clear: function() { this._data = {}; }
};

// Mock document ready state
document.readyState = 'complete';

// Global jasmine variables
let jasmineEnv;
let htmlReporter;

// Set up Jasmine
(function() {
    jasmineEnv = jasmine.getEnv();
    htmlReporter = new jasmine.HtmlReporter();
    jasmineEnv.addReporter(htmlReporter);
    
    jasmineEnv.specFilter = function(spec) {
        return htmlReporter.specFilter(spec);
    };
    
    // Find all script tags with spec files
    const scripts = document.querySelectorAll('script[src*="spec"]');
    let currentScriptIndex = 0;
    
    function loadNextScript() {
        if (currentScriptIndex >= scripts.length) {
            // All scripts loaded, run the tests
            jasmineEnv.execute();
            return;
        }
        
        const script = scripts[currentScriptIndex];
        const scriptPath = script.getAttribute('src');
        
        try {
            const scriptContent = fs.readFileSync(path.join(__dirname, 'platforms', 'android', 'assets', 'www', scriptPath), 'utf8');
            window.eval(scriptContent);
        } catch (e) {
            console.error('Error loading script', scriptPath, ':', e.message);
        }
        
        currentScriptIndex++;
        loadNextScript();
    }
    
    loadNextScript();
})();

// Handle test completion
process.on('exit', function() {
    const failures = htmlReporter.results().failedCount;
    process.exit(failures > 0 ? 1 : 0);
});
