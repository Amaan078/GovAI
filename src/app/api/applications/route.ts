import { NextResponse } from 'next/server';
import { getApplications, saveApplication, getCitizens, saveCitizen } from '@/lib/db';
import { analyzeApplication } from '@/lib/ai-service';

import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function GET() {
  const apps = getApplications();
  return NextResponse.json(apps);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const location = formData.get('location') as string;
    const description = formData.get('description') as string;
    const document = formData.get('document') as File | null;

    if (!name || !description) {
      return NextResponse.json({ error: 'Name and description are required' }, { status: 400 });
    }

    let documentUrl = undefined;
    if (document) {
      const bytes = await document.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const uploadDir = join(process.cwd(), 'public', 'uploads');
      try { await mkdir(uploadDir, { recursive: true }); } catch (e) {}
      
      const fileName = `${Date.now()}-${document.name}`;
      const path = join(uploadDir, fileName);
      await writeFile(path, buffer);
      documentUrl = `/uploads/${fileName}`;
    }

    // Call AI to analyze priority and department
    const aiAnalysis = await analyzeApplication(description);

    const newApp = {
      id: Date.now().toString(),
      name,
      description,
      priority: aiAnalysis.priority,
      department: aiAnalysis.department,
      summary: aiAnalysis.summary,
      createdAt: new Date().toISOString(),
      status: 'Open' as const,
      email,
      phone,
      location,
      documentUrl
    };

    saveApplication(newApp);

    // Auto-add to citizen list if they don't exist
    const citizens = getCitizens();
    const citizenExists = citizens.some(c => c.name.toLowerCase() === name.toLowerCase());
    
    if (!citizenExists) {
      saveCitizen({
        id: `c${Date.now()}`,
        name,
        email: email || `${name.split(' ').join('.').toLowerCase()}@example.com`,
        phone: phone || '',
        location: location || '',
        registeredAt: new Date().toISOString(),
        status: 'Active'
      });
    }

    return NextResponse.json(newApp, { status: 201 });
  } catch (error) {
    console.error('Failed to submit application:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
