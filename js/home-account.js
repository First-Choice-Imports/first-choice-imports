
import { supabase } from './supabase.js';

const accountGreeting = document.getElementById('accountGreeting');
const accountMessage = document.getElementById('accountMessage');

const guestAccountActions = document.getElementById('guestAccountActions');
const memberAccountActions = document.getElementById('memberAccountActions');

const homeSignOut = document.getElementById('homeSignOut');

const accountDashboardLink = memberAccountActions?.querySelector('a');

async function updateHomepageAccount(user) {

    if (!user) {
        accountGreeting.textContent = 'Hello, Guest!';

        accountMessage.textContent =
            'Welcome to First Choice Imports. Sign in or create an account to get started.';

        guestAccountActions.hidden = false;
        memberAccountActions.hidden = true;

        return;
    }

    // Check whether the logged-in user is an administrator
    accountGreeting.textContent = 'Hello!';

    accountMessage.textContent = 'Verifying your account...';

    guestAccountActions.hidden = true;
    memberAccountActions.hidden = false;

    accountDashboardLink.textContent = 'Checking Account...';
    accountDashboardLink.href = '#';

    const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

    if (error) {
        console.error('Admin verification failed:', error.message);

        accountGreeting.textContent = 'Hello!';
        accountMessage.textContent =
            'We could not verify your account type. Please refresh the page and try again.';

        accountDashboardLink.textContent = 'Account Unavailable';
        accountDashboardLink.href = '#';

        return;
    }

    if (data) {

        // ADMIN ACCOUNT
        const fullName = user.user_metadata?.full_name;
        const firstName = fullName
            ? fullName.trim().split(' ')[0]
            : 'Admin';

        accountGreeting.textContent = `Hello, ${firstName}!`;

        accountMessage.textContent =
            'Welcome back. Access your First Choice Imports administration centre.';

        accountDashboardLink.textContent = 'Admin Dashboard';
        accountDashboardLink.href = 'admin/dashboard.html';

    } else {

        // NORMAL CUSTOMER ACCOUNT
        const fullName = user.user_metadata?.full_name;
        const firstName = fullName
            ? fullName.trim().split(' ')[0]
            : user.email?.split('@')[0] || 'Customer';

        accountGreeting.textContent = `Hello, ${firstName}!`;

        accountMessage.textContent =
            'Welcome back to First Choice Imports. Explore our latest products.';

        accountDashboardLink.textContent = 'My Account';
        accountDashboardLink.href = 'account/dashboard.html';
    }
}


// Check the current login session
async function checkCustomerSession() {

    const { data, error } = await supabase.auth.getSession();

    if (error) {
        console.error('Could not check customer session:', error.message);
        return;
    }

    await updateHomepageAccount(data.session?.user || null);
}

checkCustomerSession();


// Update the homepage whenever the login session changes
supabase.auth.onAuthStateChange((_event, session) => {
    updateHomepageAccount(session?.user || null);
});


// Prevent navigation if account verification failed
accountDashboardLink?.addEventListener('click', function(event) {
    if (accountDashboardLink.href.endsWith('#')) {
        event.preventDefault();
    }
});


// Sign out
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
