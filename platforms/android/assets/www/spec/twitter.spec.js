/*
 * Tests for Twitter scheduling functionality
 */

describe('Twitter Scheduler', function() {
    var twitterScheduler;
    
    beforeEach(function() {
        // Mock Twitter API and storage
        var scheduledPosts = [];
        
        twitterScheduler = {
            schedulePost: function(content, scheduledTime, callback) {
                var post = {
                    id: Date.now(),
                    content: content,
                    scheduledTime: scheduledTime,
                    createdAt: new Date(),
                    status: 'scheduled'
                };
                scheduledPosts.push(post);
                setTimeout(function() {
                    callback(null, post);
                }, 100);
            },
            cancelPost: function(postId, callback) {
                var index = scheduledPosts.findIndex(function(post) {
                    return post.id === postId;
                });
                if (index !== -1) {
                    scheduledPosts.splice(index, 1);
                    setTimeout(function() {
                        callback(null, true);
                    }, 100);
                } else {
                    setTimeout(function() {
                        callback(new Error('Post not found'), false);
                    }, 100);
                }
            },
            getScheduledPosts: function() {
                return scheduledPosts;
            },
            getUpcomingPosts: function(hoursAhead) {
                var now = new Date();
                var futureTime = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
                
                return scheduledPosts.filter(function(post) {
                    return post.scheduledTime >= now && post.scheduledTime <= futureTime;
                });
            },
            formatPostForTwitter: function(content, maxLength) {
                if (content.length <= maxLength) {
                    return content;
                }
                return content.substring(0, maxLength - 3) + '...';
            }
        };
    });
    
    afterEach(function() {
        twitterScheduler = null;
    });
    
    describe('schedulePost', function() {
        it('should schedule a post with valid content and time', function(done) {
            runs(function() {
                var content = 'Test tweet content';
                var scheduledTime = new Date(Date.now() + 3600000); // 1 hour from now
                
                twitterScheduler.schedulePost(content, scheduledTime, function(error, post) {
                    expect(error).toBeNull();
                    expect(post).toBeDefined();
                    expect(post.content).toBe(content);
                    expect(post.status).toBe('scheduled');
                    done();
                });
            });
        });
        
        it('should reject empty content', function(done) {
            runs(function() {
                var scheduledTime = new Date(Date.now() + 3600000);
                
                twitterScheduler.schedulePost('', scheduledTime, function(error, post) {
                    expect(error).toBeDefined();
                    expect(post).toBeUndefined();
                    done();
                });
            });
        });
    });
    
    describe('cancelPost', function() {
        it('should cancel a scheduled post', function(done) {
            runs(function() {
                var content = 'Test tweet to cancel';
                var scheduledTime = new Date(Date.now() + 3600000);
                
                twitterScheduler.schedulePost(content, scheduledTime, function(error, post) {
                    twitterScheduler.cancelPost(post.id, function(error, success) {
                        expect(error).toBeNull();
                        expect(success).toBe(true);
                        
                        var posts = twitterScheduler.getScheduledPosts();
                        expect(posts.length).toBe(0);
                        done();
                    });
                });
            });
        });
        
        it('should handle cancellation of non-existent post', function(done) {
            runs(function() {
                twitterScheduler.cancelPost(999999, function(error, success) {
                    expect(error).toBeDefined();
                    expect(success).toBe(false);
                    done();
                });
            });
        });
    });
    
    describe('getUpcomingPosts', function() {
        it('should return posts scheduled within specified hours', function() {
            var now = new Date();
            var post1 = new Date(now.getTime() + 30 * 60000); // 30 minutes
            var post2 = new Date(now.getTime() + 2 * 3600000); // 2 hours
            var post3 = new Date(now.getTime() + 5 * 3600000); // 5 hours
            
            // Manually add posts to mock storage
            var posts = [
                { id: 1, scheduledTime: post1 },
                { id: 2, scheduledTime: post2 },
                { id: 3, scheduledTime: post3 }
            ];
            
            // Temporarily replace the internal array
            var originalPosts = twitterScheduler.getScheduledPosts();
            twitterScheduler.getScheduledPosts = function() { return posts; };
            
            var upcoming = twitterScheduler.getUpcomingPosts(3);
            
            expect(upcoming.length).toBe(2);
            expect(upcoming[0].id).toBe(1);
            expect(upcoming[1].id).toBe(2);
        });
    });
    
    describe('formatPostForTwitter', function() {
        it('should return content unchanged if within limit', function() {
            var content = 'Short tweet';
            var formatted = twitterScheduler.formatPostForTwitter(content, 280);
            
            expect(formatted).toBe(content);
        });
        
        it('should truncate content that exceeds limit', function() {
            var content = 'A'.repeat(300);
            var formatted = twitterScheduler.formatPostForTwitter(content, 280);
            
            expect(formatted.length).toBe(280);
            expect(formatted.substring(277)).toBe('...');
        });
    });
});
