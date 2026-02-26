/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

var app = {
    // Application Constructor
    initialize: function() {
        document.addEventListener('deviceready', this.onDeviceReady.bind(this), false);
    },

    // deviceready Event Handler
    onDeviceReady: function() {
        this.receivedEvent('deviceready');
        this.createButtons();
    },

    // Update DOM on a Received Event
    receivedEvent: function(id) {
        var parentElement = document.getElementById(id);
        var listeningElement = parentElement.querySelector('.listening');
        var receivedElement = parentElement.querySelector('.received');

        listeningElement.setAttribute('style', 'display:none;');
        receivedElement.setAttribute('style', 'display:block;');

        console.log('Received Event: ' + id);
    },

    // Create buttons for different Reddit categories
    createButtons: function() {
        var container = document.getElementById('button-container');
        
        // Simplified list of subreddits
        var subreddits = [
            'pics', 'funny', 'gifs', 'aww',
            'videos', 'gaming', 'technology', 'science',
            'music', 'art', 'history', 'literature',
            'fitness', 'health', 'nutrition', 'wellness',
            'travel', 'photography', 'nature', 'animals'
        ];

        // Create buttons for each subreddit
        subreddits.forEach(function(subreddit) {
            var button = document.createElement('button');
            button.textContent = subreddit;
            button.className = 'reddit-btn';
            button.onclick = function() {
                app.scrapeReddit(subreddit);
            };
            container.appendChild(button);
        });
    },

    // Scrape Reddit for a specific subreddit
    scrapeReddit: function(subreddit) {
        var url = 'https://www.reddit.com/r/' + subreddit + '/.json';
        
        fetch(url)
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(function(data) {
                app.displayContent(data);
            })
            .catch(function(error) {
                console.error('Error fetching data:', error);
                alert('Failed to load content from r/' + subreddit);
            });
    },

    // Display scraped content
    displayContent: function(data) {
        var container = document.getElementById('content-container');
        container.innerHTML = '';
        
        data.data.children.forEach(function(post) {
            var postDiv = document.createElement('div');
            postDiv.className = 'post';
            
            var title = document.createElement('h3');
            title.textContent = post.data.title;
            
            var link = document.createElement('a');
            link.href = post.data.url;
            link.textContent = post.data.url;
            link.target = '_blank';
            
            postDiv.appendChild(title);
            postDiv.appendChild(link);
            container.appendChild(postDiv);
        });
    }
};

app.initialize();