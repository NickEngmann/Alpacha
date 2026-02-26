/*
 * Test runner for Alpacha Cordova app
 * Runs Jasmine tests with mocked browser APIs
 */

var fs = require('fs');
var path = require('path');

// Mock browser environment
var jsdom = require('jsdom');
var { JSDOM } = jsdom;

// Create a DOM environment
var dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
    url: 'http://localhost',
    pretendToBeVisual: true,
    resources: 'usable'
});

global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;
global.XMLHttpRequest = dom.window.XMLHttpRequest;
global.addEventListener = dom.window.addEventListener;
global.removeEventListener = dom.window.removeEventListener;
global.setTimeout = dom.window.setTimeout;
global.clearTimeout = dom.window.clearTimeout;
global.setInterval = dom.window.setInterval;
global.clearInterval = dom.window.clearInterval;

// Load Jasmine
var jasminePath = path.join(__dirname, 'www', 'spec', 'lib', 'jasmine-1.2.0', 'jasmine.js');
var jasmineSrc = fs.readFileSync(jasminePath, 'utf8');
eval(jasmineSrc);

// Load helper
var helperPath = path.join(__dirname, 'www', 'spec', 'helper.js');
var helperSrc = fs.readFileSync(helperPath, 'utf8');
eval(helperSrc);

// Load main app code
var appPath = path.join(__dirname, 'www', 'js', 'index.js');
var appSrc = fs.readFileSync(appPath, 'utf8');
eval(appSrc);

// Load test files
var specDir = path.join(__dirname, 'www', 'spec');
var specFiles = fs.readdirSync(specDir).filter(function(file) {
    return file.match(/\.spec\.js$/);
});

console.log('Loading test files:', specFiles);

specFiles.forEach(function(file) {
    var filePath = path.join(specDir, file);
    var src = fs.readFileSync(filePath, 'utf8');
    eval(src);
});

// Run tests
var jasmineEnv = jasmine.getEnv();
jasmineEnv.execute();

// Check results after a short delay
setTimeout(function() {
    var results = jasmineEnv.currentRunner().results();
    var passed = results.passed();
    var failed = results.failedCount;
    
    console.log('\n========================================');
    console.log('Test Results:');
    console.log('  Passed: ' + passed);
    console.log('  Failed: ' + failed);
    console.log('========================================');
    
    if (failed > 0) {
        process.exit(1);
    } else {
        process.exit(0);
    }
}, 1000);
