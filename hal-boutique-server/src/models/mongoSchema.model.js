export function createUserDocument(payload, hashedPassword) {
  return {
    _id: `user-${Date.now().toString(36)}`,
    username: String(payload.username || '').trim(),
    password: hashedPassword,
    name: String(payload.name || payload.username || '').trim(),
    sex: payload.sex || 'male',
    birthday: payload.birthday || '',
    email: String(payload.email || '').trim(),
    phoneNumber: String(payload.phoneNumber || '').trim(),
    address: String(payload.address || '').trim(),
    avatar: payload.avatar || '',
    role: 'user',
    membershipTier: 'Maison Member',
    createdAt: new Date().toISOString(),
  };
}
