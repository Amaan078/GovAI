import { NextResponse } from 'next/server';
import { getCitizens, getApplications, deleteCitizen } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const citizens = getCitizens();
    const citizen = citizens.find(c => c.id === id);

    if (!citizen) {
      return NextResponse.json({ error: 'Citizen not found' }, { status: 404 });
    }

    const applications = getApplications();
    const hasActiveCase = applications.some(app => 
      app.name.toLowerCase() === citizen.name.toLowerCase() && 
      (app.status === 'Open' || app.status === 'In Progress')
    );

    const enrichedCitizen = {
      ...citizen,
      status: hasActiveCase ? 'Active' : 'Inactive'
    };

    return NextResponse.json(enrichedCitizen);
  } catch (error) {
    console.error('Error fetching citizen:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = deleteCitizen(id);
    if (!success) {
      return NextResponse.json({ error: 'Citizen not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting citizen:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
