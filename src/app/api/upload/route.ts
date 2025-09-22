import { NextRequest, NextResponse } from 'next/server'

// Handle CORS preflight requests
export async function OPTIONS(request: NextRequest) {
  const response = new NextResponse(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
  return response;
}

import { promises as fs } from 'fs'
import path from 'path'
import { nanoid } from 'nanoid'
    
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type')
    if (!contentType || !contentType.includes('multipart/form-data')) {
      console.log('Invalid content type:', contentType)
      return NextResponse.json(
        { error: 'Invalid content type. Expected multipart/form-data' },
        { status: 400 }
      )
    }

    // Parse form data
    console.log('Parsing form data...')
    const formData = await request.formData()
    console.log('Form data keys:', [...formData.keys()])
    const file = formData.get('file') as File | null
    console.log('File object:', file)

    if (!file) {
      console.log('No file provided in form data')
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Create uploads directory if it doesn't exist
    console.log('Creating uploads directory...')
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    await fs.mkdir(uploadDir, { recursive: true })

    // Generate unique filename
    console.log('Generating unique filename...')
    const fileExtension = path.extname(file.name)
    const uniqueFilename = `${nanoid()}${fileExtension}`
    const filePath = path.join(uploadDir, uniqueFilename)

    // Convert File to Buffer
    console.log('Converting file to buffer...')
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Save file to disk
    console.log('Saving file to disk...')
    await fs.writeFile(filePath, buffer)

    // Return the URL where the file can be accessed
    console.log('File saved successfully:', uniqueFilename)
    const url = `/uploads/${uniqueFilename}`

    const response = NextResponse.json({ url })
    response.headers.set('Access-Control-Allow-Origin', '*')
    return response
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
