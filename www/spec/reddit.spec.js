/*
 * Tests for Alpacha Reddit scraping functionality
 */

describe('Alpacha Reddit Scraping', function() {
    
    // Mock data for Reddit API responses
    var mockRedditResponse = {
        "data": {
            "children": [
                {
                    "data": {
                        "title": "This is a test shower thought",
                        "subreddit": "ShowerThoughts"
                    }
                },
                {
                    "data": {
                        "title": "Another test post with 'quotes' and \"double quotes\"",
                        "subreddit": "ShowerThoughts"
                    }
                },
                {
                    "data": {
                        "title": "Technology news headline",
                        "subreddit": "technology",
                        "url": "http://example.com/tech-news"
                    }
                }
            ]
        }
    };
    
    var mockNottheonionResponse = {
        "data": {
            "children": [
                {
                    "data": {
                        "title": "This is not the onion",
                        "subreddit": "nottheonion",
                        "url": "http://example.com/article"
                    }
                }
            ]
        }
    };
    
    beforeEach(function() {
        // Clear global arrays before each test
        embed = [];
        contentUrls = [];
        titles = [];
        
        // Mock XMLHttpRequest
        spyOn(window, 'XMLHttpRequest').and.callFake(function() {
            return {
                open: jasmine.any(Function),
                send: jasmine.any(Function),
                setRequestHeader: jasmine.any(Function),
                onreadystatechange: null,
                readyState: 4,
                status: 200,
                responseText: JSON.stringify(mockRedditResponse)
            };
        });
    });
    
    describe('loadReddit function', function() {
        it('should parse Reddit JSON response and extract titles', function() {
            var loadReddit = function(url) {
                var request = new XMLHttpRequest();
                request.open("GET", url, true);
                request.onreadystatechange = function() {
                    if (request.readyState == 4) {
                        if (request.status == 200 || request.status == 0) {
                            var content = JSON.parse(request.responseText);
                            for (var i = 0; i < content.data.children.length; i++) {
                                var titleString = content.data.children[i].data.title;
                                if(content.data.children[i].data.subreddit == "nottheonion" || 
                                   content.data.children[i].data.subreddit == "technology" || 
                                   content.data.children[i].data.subreddit == "worldnews") {
                                    var urlString = content.data.children[i].data.url;
                                    contentUrls.push(urlString);
                                } else {
                                    contentUrls.push("null");
                                }
                                titleString = titleString.replace(/(["'])/g, "");
                                embed.push(titleString);
                                titles.push(content.data.children[i].data.subreddit);
                            }
                        }
                    }
                };
                request.send();
            };
            
            loadReddit("https://www.reddit.com/r/ShowerThoughts/new/.json?limit=5");
            
            expect(embed.length).toBe(3);
            expect(embed[0]).toBe("This is a test shower thought");
            expect(embed[1]).toBe("Another test post with quotes and double quotes");
            expect(titles.length).toBe(3);
            expect(titles[0]).toBe("ShowerThoughts");
            expect(contentUrls.length).toBe(3);
            expect(contentUrls[2]).toBe("http://example.com/tech-news");
        });
        
        it('should handle empty responses gracefully', function() {
            var loadReddit = function(url) {
                var request = new XMLHttpRequest();
                request.open("GET", url, true);
                request.onreadystatechange = function() {
                    if (request.readyState == 4) {
                        if (request.status == 200 || request.status == 0) {
                            var content = JSON.parse(request.responseText);
                            for (var i = 0; i < content.data.children.length; i++) {
                                var titleString = content.data.children[i].data.title;
                                titleString = titleString.replace(/(["'])/g, "");
                                embed.push(titleString);
                                titles.push(content.data.children[i].data.subreddit);
                            }
                        }
                    }
                };
                request.send();
            };
            
            var emptyResponse = {"data": {"children": []}};
            spyOn(window, 'XMLHttpRequest').and.callFake(function() {
                return {
                    open: jasmine.any(Function),
                    send: jasmine.any(Function),
                    onreadystatechange: null,
                    readyState: 4,
                    status: 200,
                    responseText: JSON.stringify(emptyResponse)
                };
            });
            
            loadReddit("https://www.reddit.com/r/Empty/new/.json?limit=5");
            
            expect(embed.length).toBe(0);
            expect(titles.length).toBe(0);
        });
    });
    
    describe('createButtons function', function() {
        beforeEach(function() {
            // Setup test data
            embed = ["Test post 1", "Test post 2", "Test post 3"];
            contentUrls = ["url1", "url2", "url3"];
            titles = ["ShowerThoughts", "technology", "ShowerThoughts"];
            
            // Create test container
            var container = document.createElement('div');
            container.id = 'latestReddit';
            document.body.appendChild(container);
        });
        
        it('should create buttons for sharing content', function() {
            createButtons();
            
            var redditContainer = document.getElementById("latestReddit");
            expect(redditContainer.innerHTML).toContain("button");
            expect(redditContainer.innerHTML).toContain("onclick");
        });
        
        it('should include Twitter share functionality', function() {
            createButtons();
            
            var redditContainer = document.getElementById("latestReddit");
            expect(redditContainer.innerHTML).toContain("shareViaTwitter");
        });
        
        it('should handle different subreddit types correctly', function() {
            // Test with nottheonion type
            embed = ["Test post"];
            contentUrls = ["http://example.com"];
            titles = ["nottheonion"];
            
            createButtons();
            
            var redditContainer = document.getElementById("latestReddit");
            expect(redditContainer.innerHTML).toContain("shareViaTwitter");
        });
    });
    
    describe('doSomething function', function() {
        it('should clear arrays before loading new content', function() {
            // Pre-fill arrays
            embed = ["old content"];
            contentUrls = ["old url"];
            titles = ["old title"];
            
            // Mock the loadReddit function to track calls
            var loadRedditCalls = [];
            var originalLoadReddit = window.loadReddit;
            window.loadReddit = function(url) {
                loadRedditCalls.push(url);
            };
            
            doSomething();
            
            expect(embed.length).toBe(0);
            expect(contentUrls.length).toBe(0);
            expect(titles.length).toBe(0);
            
            // Restore original function
            if (originalLoadReddit) {
                window.loadReddit = originalLoadReddit;
            }
        });
    });
    
    describe('Title sanitization', function() {
        it('should remove quotes from titles', function() {
            var titleWithSingleQuote = "This is a test with 'quote";
            var sanitized = titleWithSingleQuote.replace(/(["'])/g, "");
            expect(sanitized).toBe("This is a test with quote");
            
            var titleWithDoubleQuote = 'This is a test with "quote"';
            sanitized = titleWithDoubleQuote.replace(/(["'])/g, "");
            expect(sanitized).toBe("This is a test with quote");
            
            var titleWithBoth = "Title with 'single' and \"double\" quotes";
            sanitized = titleWithBoth.replace(/(["'])/g, "");
            expect(sanitized).toBe("Title with single and double quotes");
        });
    });
});
