// Read only from the authenticated user's server-managed app metadata.
export function activeRewardUntil(user: {app_metadata: Record<string, unknown>}) {
 const expiry = user.app_metadata.toolnexa_reward_until;
 return typeof expiry === 'string' && Date.parse(expiry) > Date.now() ? expiry : null;
}
