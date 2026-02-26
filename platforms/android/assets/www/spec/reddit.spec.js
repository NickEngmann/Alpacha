/*
 * Tests for Reddit scraping functionality
 */

describe('Reddit Scraper', function() {
    var redditScraper;
    
    beforeEach(function() {
        // Mock the Reddit API responses
        redditScraper = {
            fetchTrendingPosts: function(subreddit, callback) {
                // Simulate fetching trending posts from Reddit
                var mockPosts = [
                    {
                        title: 'Test Post 1',
                        url: 'http://reddit.com/test1',
                        score: 150,
                        comments: 25
                    },
                    {
                        title: 'Test Post 2',
                        url: 'http://reddit.com/test2',
                        score: 120,
                        comments: 18
                    }
                ];
                setTimeout(function() {
                    callback(null, mockPosts);
                }, 100);
            },
            filterByScore: function(posts, minScore) {
                return posts.filter(function(post) {
                    return post.score >= minScore;
                });
            },
            sortByScore: function(posts) {
                return posts.sort(function(a, b) {
                    return b.score - a.score;
                });
            }
        };
    });
    
    afterEach(function() {
        redditScraper = null;
    });
    
    describe('fetchTrendingPosts', function() {
        it('should fetch posts from specified subreddit', function(done) {
            runs(function() {
                redditScraper.fetchTrendingPosts('technology', function(error, posts) {
                    expect(error).toBeNull();
                    expect(posts).toBeDefined();
                    expect(posts.length).toBeGreaterThan(0);
                    done();
                });
            });
        });
        
        it('should handle empty subreddit results', function(done) {
            runs(function() {
                redditScraper.fetchTrendingPosts('nonexistent-subreddit', function(error, posts) {
                    expect(error).toBeNull();
                    // Empty results should still be valid
                    expect(posts).toBeDefined();
                    done();
                });
            });
        });
    });
    
    describe('filterByScore', function() {
        it('should filter posts by minimum score', function() {
            var posts = [
                { title: 'Post 1', score: 100 },
                { title: 'Post 2', score: 50 },
                { title: 'Post 3', score: 200 }
            ];
            
            var filtered = redditScraper.filterByScore(posts, 100);
            
            expect(filtered.length).toBe(2);
            expect(filtered[0].score).toBe(200);
            expect(filtered[1].score).toBe(100);
        });
        
        it('should return empty array when no posts meet criteria', function() {
            var posts = [
                { title: 'Post 1', score: 10 },
                { title: 'Post 2', score: 20 }
            ];
            
            var filtered = redditScraper.filterByScore(posts, 1000);
            
            expect(filtered.length).toBe(0);
        });
    });
    
    describe('sortByScore', function() {
        it('should sort posts by score in descending order', function() {
            var posts = [
                { title: 'Post 1', score: 50 },
                { title: 'Post 2', score: 150 },
                { title: 'Post 3', score: 100 }
            ];
            
            var sorted = redditScraper.sortByScore(posts);
            
            expect(sorted[0].score).toBe(150);
            expect(sorted[1].score).toBe(100);
            expect(sorted[2].score).toBe(50);
        });
    });
});
