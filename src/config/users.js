export const USERS = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    name: 'User 1',
    mobile: '9999999999',
    password: 'Password@123',
    profileId: '00000000-0000-0001-0000-000000000001',
    profileType: 'Personal',
    initials: 'U1',
    token: import.meta.env.VITE_USER1_TOKEN || '',
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    name: 'User 2',
    mobile: '8888888888',
    password: 'Password@123',
    profileId: '00000000-0000-0001-0000-000000000002',
    profileType: 'Personal',
    initials: 'U2',
    token: import.meta.env.VITE_USER2_TOKEN || '',
  },
];

export const CONVERSATION_ID = 'conv-user1-user2-fixed';
