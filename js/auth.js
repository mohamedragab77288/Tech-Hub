/* ========================================= */
/* auth.js — users and session management    */
/* ========================================= */

/* ========================================= */
/*  Auth class */
/* ========================================= */

class Auth {

    constructor() {
        this.usersKey = "techhub_users";
        this.sessionKey = "techhub_current_user";
    }

    // Simple hash for storing passwords in localStorage
    hash(password) {
        var text = "techhub-secure-salt::" + password;
        var hash = 0;

        for (var i = 0; i < text.length; i++) {
            hash = ((hash << 5) - hash) + text.charCodeAt(i);
            hash = hash & hash;
        }

        return String(hash);
    }

    // Validate email shape
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Get all users from localStorage
    getUsers() {
        return JSON.parse(localStorage.getItem(this.usersKey) || "[]");
    }

    // Save all users into localStorage
    saveUsers(users) {
        localStorage.setItem(this.usersKey, JSON.stringify(users));
    }

    // Create a new user account
    signup(name, email, password, confirmPassword) {
        name = name.trim();
        email = email.trim();

        if (!name) {
            return {
                ok: false,
                message: "Please enter your name."
            };
        }

        if (!this.isValidEmail(email)) {
            return {
                ok: false,
                message: "Please enter a valid email address."
            };
        }

        if (password.length < 6) {
            return {
                ok: false,
                message: "Password must be at least 6 characters."
            };
        }

        if (password !== confirmPassword) {
            return {
                ok: false,
                message: "Passwords do not match."
            };
        }

        var users = this.getUsers();

        for (var i = 0; i < users.length; i++) {
            if (users[i].email.toLowerCase() === email.toLowerCase()) {
                return {
                    ok: false,
                    message: "This email is already registered. Please log in."
                };
            }
        }

        var user = {
            name: name,
            email: email,
            passwordHash: this.hash(password)
        };

        users.push(user);
        this.saveUsers(users);

        return {
            ok: true,
            message: "Account created successfully!",
            user: user
        };
    }

    // Check user email and password
    login(email, password) {
        email = email.trim();

        var users = this.getUsers();
        var passwordHash = this.hash(password);

        for (var i = 0; i < users.length; i++) {
            if (users[i].email.toLowerCase() === email.toLowerCase() &&
                users[i].passwordHash === passwordHash) {
                return {
                    ok: true,
                    message: "Welcome back, " + users[i].name + "!",
                    user: users[i]
                };
            }
        }

        return {
            ok: false,
            message: "Incorrect email or password."
        };
    }

    // Save current user session
    setCurrentUser(user) {
        var sessionUser = {
            name: user.name,
            email: user.email
        };

        localStorage.setItem(this.sessionKey, JSON.stringify(sessionUser));
    }

    // Return the current logged user
    getCurrentUser() {
        return JSON.parse(localStorage.getItem(this.sessionKey) || "null");
    }

    // Remove current session
    logout() {
        localStorage.removeItem(this.sessionKey);
    }
}

/* ========================================= */
/*  Shared auth object */
/* ========================================= */

var auth = new Auth();