const fs = require('fs');
const path = require('path');

const usersFile = path.join(__dirname, 'users.json');

function loadUsers() {
  try {
    const data = fs.readFileSync(usersFile, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function saveUsers(users) {
  try {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving users:', err);
  }
}

// Export users array with helper methods
const users = loadUsers();

// Override push to persist data
const originalPush = users.push;
users.push = function (...args) {
  const result = originalPush.apply(this, args);
  saveUsers(users);
  return result;
};

module.exports = users;
