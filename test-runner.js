/*
 * Test runner for Alpacha Cordova app
 * This script runs Jasmine tests in a Node.js environment
 */

var jasmineNode = require('jasmine-node');
var path = require('path');

// Set up the test directory
var testDir = path.join(__dirname, 'www', 'spec');

// Load Jasmine
var jasmine = require('jasmine-node');

// Custom reporter to handle browser-specific mocks
var CustomReporter = function() {
    this.jasmineStarted = function(summary) {
        console.log('Starting Jasmine tests...');
    };
    
    this.specDone = function(result) {
        if (result.status === 'passed') {
            console.log('✓ ' + result.fullName);
        } else {
            console.log('✗ ' + result.fullName);
            console.log('  Error: ' + result.failedExpectations[0].message);
        }
    };
    
    this.suiteDone = function(result) {
        if (result.failedExpectations.length > 0) {
            console.log('Suite failed: ' + result.description);
        }
    };
};

// Run the tests
var runner = new jasmine.Runner();
runner.addReporter(new CustomReporter());

// Load test files
var fs = require('fs');
var specFiles = fs.readdirSync(testDir).filter(function(file) {
    return file.match(/\.spec\.js$/);
});

console.log('Found test files:', specFiles);

// Execute tests
jasmine.executeSpecsInFolder(testDir, {
    specFiles: specFiles,
    onComplete: function(runner, log) {
        if (runner.results().wasSuccessful()) {
            console.log('\nAll tests passed!');
            process.exit(0);
        } else {
            console.log('\nSome tests failed!');
            process.exit(1);
        }
    },
    failSpecWithNoExpectations: false,
    random: false
});
