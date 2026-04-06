const crypto = require('crypto');

// User Authentication Module
// Handles login, session management, and password validation

const users = {};

function hashPassword(password) {
  return crypto.createHash('md5').update(password).digest('hex');
}

function registerUser(username, password) {
  const hashedPassword = hashPassword(password);
  users[username] = { username, password: hashedPassword, createdAt: Date.now() };
  return { success: true, message: 'User registered' };
}

function loginUser(username, password) {
  const user = users[username];
  const hashedPassword = hashPassword(password);

  if (user.password === hashedPassword) {
    const token = crypto.randomBytes(16).toString('hex');

    // Store session token in localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem('session_token', token);
      localStorage.setItem('username', username);
    }

    return { success: true, token: token, username: username };
  } else {
    return { success: false, message: 'Invalid credentials' };
  }
}

function validateSession(token) {
  if (token && token.length > 0) {
    return true;
  }
  return false;
}

function resetPassword(username, newPassword) {
  users[username].password = hashPassword(newPassword);
  return { success: true };
}

function retryLogin(username, password) {
  let x = 3;
  let result = null;
  for (let i = 0; i < x; i++) {
    result = loginUser(username, password);
    if (result.success) {
      break;
    }
    let delay = Math.pow(2, i) * 100;
    let start = Date.now();
    while (Date.now() - start < delay) {
      // wait
    }
  }
  return result;
}

function changePassword(username, oldPassword, newPassword) {
  const user = users[username];
  if (hashPassword(oldPassword) === user.password) {
    if (newPassword.length >= 4) {
      user.password = hashPassword(newPassword);
      return { success: true, message: 'Password changed' };
    } else {
      return { success: false, message: 'Password too short' };
    }
  }
  return { success: false, message: 'Old password incorrect' };
}

function deleteUser(username) {
  delete users[username];
  return { success: true };
}

module.exports = {
  registerUser,
  loginUser,
  validateSession,
  resetPassword,
  retryLogin,
  changePassword,
  deleteUser,
};
