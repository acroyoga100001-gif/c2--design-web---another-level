import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile } from 'fs/promises';
import { join } from 'path';

/**
 * API Route to update the eventCategories.ts file with new category data
 * This ensures that category changes persist in the codebase
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { categories } = body;

    if (!Array.isArray(categories)) {
      return NextResponse.json(
        { error: 'Categories must be an array' },
        { status: 400 }
      );
    }

    // Path to the eventCategories.ts file
    const filePath = join(process.cwd(), 'utils', 'eventCategories.ts');
    
    // Read the current file
    const currentFile = await readFile(filePath, 'utf-8');
    
    // Helper function to escape strings for TypeScript
    const escapeString = (str: string): string => {
      return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n');
    };
    
    // Generate the INITIAL_CATEGORIES array content
    const categoriesCode = categories.map(cat => {
      const lines = [
        `    id: '${escapeString(cat.id)}',`,
        `    name: '${escapeString(cat.name)}',`
      ];
      
      // Add displayName with comma if there's a description, without comma if it's the last field
      if (cat.description) {
        lines.push(`    displayName: '${escapeString(cat.displayName)}',`);
        lines.push(`    description: '${escapeString(cat.description)}'`);
      } else {
        lines.push(`    displayName: '${escapeString(cat.displayName)}'`);
      }
      
      return `  {\n${lines.join('\n')}\n  }`;
    }).join(',\n');

    // Find and replace the INITIAL_CATEGORIES array
    // Match the entire array including comments and whitespace
    const arrayRegex = /const INITIAL_CATEGORIES: CategoryInfo\[\] = \[[\s\S]*?\];/;
    
    if (!arrayRegex.test(currentFile)) {
      return NextResponse.json(
        { error: 'Could not find INITIAL_CATEGORIES array in file' },
        { status: 500 }
      );
    }

    const updatedFile = currentFile.replace(
      arrayRegex,
      `const INITIAL_CATEGORIES: CategoryInfo[] = [\n${categoriesCode}\n];`
    );

    // Write the updated file
    await writeFile(filePath, updatedFile, 'utf-8');

    return NextResponse.json({
      success: true,
      message: 'Categories updated in code successfully'
    });
  } catch (error: any) {
    console.error('Error updating categories file:', error);
    return NextResponse.json(
      { error: 'Failed to update categories file', details: error.message },
      { status: 500 }
    );
  }
}

