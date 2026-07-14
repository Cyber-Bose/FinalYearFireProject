import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { uid, newPassword } = await request.json();

    if (!uid || !newPassword) {
      return NextResponse.json({ error: 'Missing uid or newPassword fields.' }, { status: 400 });
    }

    // Local development simulation (Clerk auth has been disabled)
    console.log(`[SIMULATOR] Resetting password for user ${uid} to: ${newPassword}`);
    return NextResponse.json({ 
      success: true, 
      mode: 'mock', 
      message: 'Password reset simulated successfully.'
    });
  } catch (error: any) {
    console.error('Password reset handler failed:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
