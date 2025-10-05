// loginAuth.js - CLEAN & OPTIMIZED
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { 
  getAuth, 
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDjofReHMYrEfToet5ipcBa8Zr6XccT8kg",
  authDomain: "carrier-advisor-e325b.firebaseapp.com",
  projectId: "carrier-advisor-e325b",
  storageBucket: "carrier-advisor-e325b.firebasestorage.app",
  messagingSenderId: "627638806569",
  appId: "1:627638806569:web:d27153b51cf079f6a65438"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

function showMessage(msg, success = false) {
  const messageDiv = document.getElementById('signInMessage');
  if (!messageDiv) return;
  
  messageDiv.innerHTML = `<span style="margin-right:8px">${success ? '✅' : '❌'}</span>${msg}`;
  messageDiv.className = success ? 'message success' : 'message error';
  messageDiv.style.display = 'block';
  
  setTimeout(() => messageDiv.style.display = 'none', 5000);
}

document.addEventListener('DOMContentLoaded', function() {
  setupEmailLogin();
  setupGoogleLogin();
  setupFacebookLogin();
  setupGuestLogin();
  setupPasswordToggle();
  setupForgotPassword();
});

function setupEmailLogin() {
  const form = document.getElementById('loginForm');
  const btn = document.querySelector('.login-btn');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  
  if (!form || !btn) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!email.value || !password.value) {
      showMessage('Please fill all fields', false);
      return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      showMessage('Invalid email format', false);
      return;
    }
    
    btn.disabled = true;
    btn.textContent = '⏳ Logging in...';
    
    try {
      const result = await signInWithEmailAndPassword(auth, email.value.trim(), password.value);
      
      sessionStorage.setItem('loggedInUserId', result.user.uid);
      sessionStorage.setItem('userEmail', result.user.email);
      
      showMessage('Login successful!', true);
      btn.textContent = '✓ Success!';
      
      setTimeout(() => window.location.href = 'home-page.html', 1000);
    } catch (error) {
      btn.disabled = false;
      btn.textContent = 'Log In';
      
      const errors = {
        'auth/invalid-credential': 'Invalid email or password',
        'auth/too-many-requests': 'Too many attempts',
        'auth/network-request-failed': 'Network error'
      };
      
      showMessage(errors[error.code] || 'Login failed', false);
    }
  });
}

function setupGoogleLogin() {
  const btn = document.querySelector('.google-signin');
  if (!btn) return;
  
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    
    try {
      const result = await signInWithPopup(auth, new GoogleAuthProvider());
      
      sessionStorage.setItem('loggedInUserId', result.user.uid);
      sessionStorage.setItem('userEmail', result.user.email);
      
      showMessage('Google login successful!', true);
      setTimeout(() => window.location.href = 'home-page.html', 1000);
    } catch (error) {
      btn.disabled = false;
      showMessage('Google sign-in failed', false);
    }
  });
}

function setupFacebookLogin() {
  const btn = document.querySelector('.facebook-signin');
  if (!btn) return;
  
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    
    try {
      const result = await signInWithPopup(auth, new FacebookAuthProvider());
      
      sessionStorage.setItem('loggedInUserId', result.user.uid);
      sessionStorage.setItem('userEmail', result.user.email);
      
      showMessage('Facebook login successful!', true);
      setTimeout(() => window.location.href = 'home-page.html', 1000);
    } catch (error) {
      btn.disabled = false;
      showMessage('Facebook sign-in failed', false);
    }
  });
}

function setupGuestLogin() {
  const btn = document.querySelector('.mobile-signin');
  if (!btn) return;
  
  const icon = btn.querySelector('.mobile-icon');
  if (icon) icon.innerHTML = '👤';
  btn.title = 'Continue as Guest';
  
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    
    try {
      const result = await signInAnonymously(auth);
      
      sessionStorage.setItem('loggedInUserId', result.user.uid);
      sessionStorage.setItem('isGuestUser', 'true');
      
      showMessage('Continuing as Guest...', true);
      setTimeout(() => window.location.href = 'home-page.html', 1000);
    } catch (error) {
      btn.disabled = false;
      showMessage(error.code === 'auth/operation-not-allowed' ? 
        'Guest login not enabled in Firebase' : 'Guest login failed', false);
    }
  });
}

function setupForgotPassword() {
  const link = document.querySelector('.forgot-password a');
  if (!link) return;
  
  link.addEventListener('click', (e) => {
    e.preventDefault();
    
    const modal = document.createElement('div');
    modal.id = 'forgotModal';
    modal.className = 'phone-modal';
    modal.innerHTML = `
      <div class="phone-modal-content">
        <span class="phone-close">&times;</span>
        <h2>🔑 Reset Password</h2>
        <p style="text-align:center;color:#666;margin-bottom:20px">
          Enter your email to receive reset link
        </p>
        <input type="email" id="resetEmail" placeholder="your@email.com" class="phone-input">
        <button id="sendResetBtn" class="otp-btn">Send Reset Link</button>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    const closeBtn = modal.querySelector('.phone-close');
    const emailInput = modal.querySelector('#resetEmail');
    const sendBtn = modal.querySelector('#sendResetBtn');
    
    const closeModal = () => modal.remove();
    closeBtn.onclick = closeModal;
    modal.onclick = (e) => { if (e.target === modal) closeModal(); };
    
    sendBtn.onclick = async () => {
      const email = emailInput.value.trim();
      
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showMessage('Enter valid email', false);
        return;
      }
      
      sendBtn.disabled = true;
      sendBtn.textContent = '⏳ Sending...';
      
      try {
        await sendPasswordResetEmail(auth, email);
        showMessage('Reset link sent! Check email', true);
        setTimeout(closeModal, 2000);
      } catch (error) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send Reset Link';
        showMessage('Failed to send reset email', false);
      }
    };
  });
}

function setupPasswordToggle() {
  const toggle = document.querySelector('.password-toggle');
  const input = document.getElementById('password');
  
  if (toggle && input) {
    toggle.addEventListener('click', () => {
      input.type = input.type === 'password' ? 'text' : 'password';
      toggle.textContent = input.type === 'password' ? '👁' : '🙈';
    });
  }
}
