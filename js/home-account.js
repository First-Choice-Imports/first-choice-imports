
import { supabase } from './supabase.js';

const accountGreeting = document.getElementById('accountGreeting');
const accountMessage = document.getElementById('accountMessage');

const guestAccountActions = document.getElementById('guestAccountActions');
const memberAccountActions = document.getElementById('memberAccountActions');

const homeSignOut = document.getElementById('homeSignOut');

function updateHomepageAccount(user) {
    if (user) {
        const fullName = user.user_metadata?.full_name;
        const firstName = fullName
            ? fullName.trim().split(' ')[0]
            : user.email?.split('@')[0] || 'Customer';

        accountGreeting.textContent = `Hello, ${firstName}!`;
        accountMessage.textContent =
            'Welcome back to First Choice Imports. Explore our latest products.';

        guestAccountActions.hidden = true;
        memberAccountActions.hidden = false;

    } else {
        accountGreeting.textContent = 'Hello, Guest!';
        accountMessage.textContent =
            'Welcome to First Choice Imports. Sign in or create an account to get started.';

        guestAccountActions.hidden = false;
        memberAccountActions.hidden = true;
    }
}

// Check whether the customer is already logged in
async function checkCustomerSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        console.error('Could not check customer session:', error.message);
        return;
    }

    updateHomepageAccount(data.session?.user || null);
}

checkCustomerSession();

// Automatically update the homepage when login or logout happens
supabase.auth.onAuthStateChange((_event, session) => {
    updateHomepageAccount(session?.user || null);
});

// Sign out from the homepage
homeSignOut.addEventListener('click', async () => {
    homeSignOut.disabled = true;
    homeSignOut.textContent = 'Signing out...';

    const { error } = await supabase.auth.signOut();

    if (error) {
        alert('Unable to sign out. Please try again.');
        homeSignOut.disabled = false;
        homeSignOut.textContent = 'Sign Out';
        console.error(error.message);
    }
});
