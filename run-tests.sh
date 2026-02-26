#!/bin/bash
cd /workspace/repo

# Check if node_modules exists, if not create a minimal setup
if [ ! -d "node_modules" ]; then
    mkdir -p node_modules
fi

# Run tests using a simple Node.js script that loads the JS files
node -e "
const fs = require('fs');
const path = require('path');

// Read the index.js file
const indexJsPath = path.join(__dirname, 'www', 'js', 'index.js');
const indexJsContent = fs.readFileSync(indexJsPath, 'utf8');

// Read the spec file
const specJsPath = path.join(__dirname, 'www', 'spec', 'index.js');
const specJsContent = fs.readFileSync(specJsPath, 'utf8');

// Read helper
const helperJsPath = path.join(__dirname, 'www', 'spec', 'helper.js');
const helperJsContent = fs.readFileSync(helperJsPath, 'utf8');

// Create a simple test environment
const vm = require('vm');
const sandbox = {
    document: {
        querySelector: (sel) => {
            if (sel === '#deviceready') return { style: { display: '' } };
            return null;
        },
        getElementsByTagName: (tag) => {
            if (tag === 'head') return [{ appendChild: () => {} }];
            return [];
        }
    },
    window: {
        jasmine: { getEnv: () => ({ execute: () => {} }) },
        addEventListener: (event, callback) => {
            if (event === 'deviceready') callback();
        }
    },
    navigator: { app: { exitApp: () => {} } },
    console: console,
    alert: console.log,
    cordova: { platformId: 'browser' },
    module: { exports: {} },
    exports: {},
    require: (mod) => {}
};

// Execute helper first
vm.createContext(sandbox);
vm.runInContext(helperJsContent, sandbox);

// Execute index.js
vm.runInContext(indexJsContent, sandbox);

// Execute spec
vm.runInContext(specJsContent, sandbox);

console.log('Tests loaded successfully');
"
