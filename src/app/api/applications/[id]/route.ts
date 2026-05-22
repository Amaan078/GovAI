import { NextResponse } from 'next/server';
import { updateApplication } from '@/lib/db';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    // Only allow updating status, adminNotes, and priority
    const updates: any = {};
    if (body.status) updates.status = body.status;
    if (body.adminNotes !== undefined) updates.adminNotes = body.adminNotes;
    if (body.priority) updates.priority = body.priority;

    const updatedApp = updateApplication(id, updates);

    if (!updatedApp) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    return NextResponse.json(updatedApp);
  } catch (error) {
    console.error('Error updating application:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
