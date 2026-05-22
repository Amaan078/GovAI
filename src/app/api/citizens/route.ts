import { NextResponse } from 'next/server';
import { getCitizens, saveCitizen, getApplications } from '@/lib/db';
import { Citizen } from '@/types';

export async function GET() {
  const citizens = getCitizens();
  const applications = getApplications();

  // Dynamically calculate status based on active applications
  const enrichedCitizens = citizens.map(citizen => {
    const hasActiveCase = applications.some(app => 
      app.name.toLowerCase() === citizen.name.toLowerCase() && 
      (app.status === 'Open' || app.status === 'In Progress')
    );
    
    return {
      ...citizen,
      status: hasActiveCase ? 'Active' : 'Inactive'
    };
  });

  return NextResponse.json(enrichedCitizens);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, location } = body;

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
    }

    const newCitizen: Citizen = {
      id: `c${Date.now()}`,
      name,
      email,
      phone: phone || '',
      location: location || '',
      registeredAt: new Date().toISOString(),
      status: 'Active',
    };

    saveCitizen(newCitizen);

    return NextResponse.json(newCitizen, { status: 201 });
  } catch (error) {
    console.error('Failed to create citizen:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
