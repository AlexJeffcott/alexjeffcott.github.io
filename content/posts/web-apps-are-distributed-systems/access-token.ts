import { isExpired, readTokens, refresh, writeTokens } from './tokens';

export const getAccessToken = () =>
  navigator.locks.request('token-refresh', async () => {
    const tokens = readTokens();
    if (!isExpired(tokens.access)) return tokens.access;

    const fresh = await refresh(tokens.refresh);
    writeTokens(fresh);
    return fresh.access;
  });
