(function () {
  'use strict';

  // Supabase credentials are externalized in config.js (loaded before this file).
  // Never commit real URLs/keys to version control: config.js is in .gitignore.
  // Copy config.example.js to config.js and fill in your Supabase project values.

  const cfg = window.APP_CONFIG || {};
  const SUPABASE_URL = cfg.SUPABASE_URL || '';
  const SUPABASE_ANON_KEY = cfg.SUPABASE_ANON_KEY || '';

  const isPlaceholder = function (value) {
    return !value || value.indexOf('YOUR_') === 0 || value.indexOf('your-') === 0;
  };

  const configured = !isPlaceholder(SUPABASE_URL) && !isPlaceholder(SUPABASE_ANON_KEY);
  let client = null;

  if (!window.supabase) {
    console.error('[GameGear] Supabase JS SDK is not loaded. Add the CDN script before supabase-client.js.');
  } else if (configured) {
    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    console.warn('[GameGear] Supabase credentials are placeholders. Copy config.example.js to config.js and fill in your Supabase project URL and anon key.');
  }

  const cache = { user: null, profile: null, promise: null };

  function fetchProfile(user) {
    if (!client || !user) return Promise.resolve(null);
    return client
      .from('profiles')
      .select('id, full_name, email, role, created_at')
      .eq('id', user.id)
      .maybeSingle()
      .then(function (result) {
        if (result.error) {
          console.warn('[GameGear] Could not load profile:', result.error.message);
          return null;
        }
        return result.data || null;
      })
      .catch(function (error) {
        console.warn('[GameGear] Profile request failed:', error);
        return null;
      });
  }

  function resolve(force) {
    if (!client) {
      return Promise.resolve({ user: null, profile: null, session: null, configured: false });
    }
    if (cache.promise && !force) return cache.promise;

    cache.promise = client.auth
      .getSession()
      .then(function (result) {
        if (result.error) {
          console.warn('[GameGear] Could not read session:', result.error.message);
        }
        const session = result.data && result.data.session ? result.data.session : null;
        cache.user = session ? session.user : null;
        return fetchProfile(cache.user).then(function (profile) {
          cache.profile = profile;
          return { user: cache.user, profile: profile, session: session, configured: true };
        });
      })
      .catch(function (error) {
        console.warn('[GameGear] Session check failed:', error);
        cache.user = null;
        cache.profile = null;
        return { user: null, profile: null, session: null, configured: true };
      });

    return cache.promise;
  }

  function refresh() {
    return resolve(true);
  }

  function signOut() {
    cache.promise = null;
    cache.user = null;
    cache.profile = null;
    if (!client) return Promise.resolve();
    return client.auth.signOut();
  }

  function roleOf(state) {
    const role = state && state.profile && state.profile.role;
    return role === 'admin' || role === 'employee' ? role : 'customer';
  }

  function displayName(state) {
    if (!state) return '';
    const profile = state.profile || {};
    const user = state.user || {};
    const meta = user.user_metadata || {};
    if (profile.full_name) return profile.full_name;
    if (meta.full_name) return meta.full_name;
    if (user.email) return user.email.split('@')[0];
    return 'Account';
  }

  function initials(value) {
    const parts = String(value || '').replace(/@.*$/, '').split(/[\s._-]+/).filter(Boolean);
    if (!parts.length) return 'PC';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  window.supabaseClient = client;
  window.GameGearAuth = {
    configured: configured,
    client: client,
    resolve: resolve,
    refresh: refresh,
    fetchProfile: fetchProfile,
    signOut: signOut,
    roleOf: roleOf,
    displayName: displayName,
    initials: initials
  };
})();
