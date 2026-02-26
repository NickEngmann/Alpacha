/*
 * Tests for reminder functionality
 */

describe('Reminder System', function() {
    var reminderSystem;
    var mockNotifications;
    
    beforeEach(function() {
        mockNotifications = [];
        
        reminderSystem = {
            createReminder: function(postId, content, reminderTime, callback) {
                var reminder = {
                    id: postId + '_' + Date.now(),
                    postId: postId,
                    content: content,
                    reminderTime: reminderTime,
                    createdAt: new Date(),
                    acknowledged: false
                };
                mockNotifications.push(reminder);
                setTimeout(function() {
                    callback(null, reminder);
                }, 100);
            },
            acknowledgeReminder: function(reminderId, callback) {
                var reminder = mockNotifications.find(function(r) {
                    return r.id === reminderId;
                });
                if (reminder) {
                    reminder.acknowledged = true;
                    setTimeout(function() {
                        callback(null, true);
                    }, 100);
                } else {
                    setTimeout(function() {
                        callback(new Error('Reminder not found'), false);
                    }, 100);
                }
            },
            getPendingReminders: function() {
                var now = new Date();
                return mockNotifications.filter(function(reminder) {
                    return !reminder.acknowledged && reminder.reminderTime <= now;
                });
            },
            getUpcomingReminders: function(minutesAhead) {
                var now = new Date();
                var futureTime = new Date(now.getTime() + minutesAhead * 60000);
                
                return mockNotifications.filter(function(reminder) {
                    return !reminder.acknowledged && 
                           reminder.reminderTime >= now && 
                           reminder.reminderTime <= futureTime;
                });
            },
            clearReminder: function(reminderId, callback) {
                var index = mockNotifications.findIndex(function(r) {
                    return r.id === reminderId;
                });
                if (index !== -1) {
                    mockNotifications.splice(index, 1);
                    setTimeout(function() {
                        callback(null, true);
                    }, 100);
                } else {
                    setTimeout(function() {
                        callback(new Error('Reminder not found'), false);
                    }, 100);
                }
            }
        };
    });
    
    afterEach(function() {
        reminderSystem = null;
        mockNotifications = [];
    });
    
    describe('createReminder', function() {
        it('should create a reminder for a scheduled post', function(done) {
            runs(function() {
                var postId = 'post123';
                var content = 'Test content';
                var reminderTime = new Date(Date.now() + 30 * 60000); // 30 minutes
                
                reminderSystem.createReminder(postId, content, reminderTime, function(error, reminder) {
                    expect(error).toBeNull();
                    expect(reminder).toBeDefined();
                    expect(reminder.postId).toBe(postId);
                    expect(reminder.content).toBe(content);
                    expect(reminder.acknowledged).toBe(false);
                    done();
                });
            });
        });
        
        it('should handle reminder creation with empty content', function(done) {
            runs(function() {
                var postId = 'post123';
                var reminderTime = new Date(Date.now() + 30 * 60000);
                
                reminderSystem.createReminder(postId, '', reminderTime, function(error, reminder) {
                    expect(error).toBeDefined();
                    expect(reminder).toBeUndefined();
                    done();
                });
            });
        });
    });
    
    describe('acknowledgeReminder', function() {
        it('should acknowledge a pending reminder', function(done) {
            runs(function() {
                var postId = 'post123';
                var content = 'Test content';
                var reminderTime = new Date(Date.now() + 30 * 60000);
                
                reminderSystem.createReminder(postId, content, reminderTime, function(error, reminder) {
                    reminderSystem.acknowledgeReminder(reminder.id, function(error, success) {
                        expect(error).toBeNull();
                        expect(success).toBe(true);
                        
                        var pending = reminderSystem.getPendingReminders();
                        expect(pending.length).toBe(0);
                        done();
                    });
                });
            });
        });
        
        it('should handle non-existent reminder', function(done) {
            runs(function() {
                reminderSystem.acknowledgeReminder('nonexistent', function(error, success) {
                    expect(error).toBeDefined();
                    expect(success).toBe(false);
                    done();
                });
            });
        });
    });
    
    describe('getUpcomingReminders', function() {
        it('should return reminders within specified time window', function() {
            var now = new Date();
            var reminder1 = new Date(now.getTime() + 10 * 60000); // 10 minutes
            var reminder2 = new Date(now.getTime() + 30 * 60000); // 30 minutes
            var reminder3 = new Date(now.getTime() + 60 * 60000); // 60 minutes
            
            var reminders = [
                { id: 'r1', reminderTime: reminder1 },
                { id: 'r2', reminderTime: reminder2 },
                { id: 'r3', reminderTime: reminder3 }
            ];
            
            reminderSystem.getPendingReminders = function() { return reminders; };
            reminderSystem.getUpcomingReminders = function(minutesAhead) {
                var now = new Date();
                var futureTime = new Date(now.getTime() + minutesAhead * 60000);
                return reminders.filter(function(r) {
                    return !r.acknowledged && 
                           r.reminderTime >= now && 
                           r.reminderTime <= futureTime;
                });
            };
            
            var upcoming = reminderSystem.getUpcomingReminders(45);
            
            expect(upcoming.length).toBe(2);
            expect(upcoming[0].id).toBe('r1');
            expect(upcoming[1].id).toBe('r2');
        });
    });
    
    describe('clearReminder', function() {
        it('should remove a reminder', function(done) {
            runs(function() {
                var postId = 'post123';
                var content = 'Test content';
                var reminderTime = new Date(Date.now() + 30 * 60000);
                
                reminderSystem.createReminder(postId, content, reminderTime, function(error, reminder) {
                    reminderSystem.clearReminder(reminder.id, function(error, success) {
                        expect(error).toBeNull();
                        expect(success).toBe(true);
                        
                        var allReminders = reminderSystem.getPendingReminders();
                        expect(allReminders.length).toBe(0);
                        done();
                    });
                });
            });
        });
    });
});
