import { BookProject, Genre } from "../types";

// Type definitions for global libraries loaded via CDN
declare const JSZip: any;
declare const saveAs: any;
declare const docx: any;
declare const window: any; // for window.jspdf and window.docx

/**
 * UTILITY: Convert Base64 to Blob
 */
const b64toBlob = (b64Data: string, contentType = '', sliceSize = 512) => {
  const byteCharacters = atob(b64Data);
  const byteArrays = [];
  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
    const slice = byteCharacters.slice(offset, offset + sliceSize);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }
  return new Blob(byteArrays, { type: contentType });
};

const getSlug = (title: string) => title.replace(/[^a-z0-9]/gi, '_').toLowerCase();

/**
 * UTILITY: Clean Markdown
 */
const cleanMarkdown = (text: string): string => {
    if (!text) return "";
    return text
        .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
        .replace(/^#+\s/gm, '')          // Remove headers (#)
        .replace(/`{3}[\s\S]*?`{3}/g, '') // Remove code blocks
        .replace(/`/g, '')               // Remove inline code
        .trim();
};

const getDocxFont = (family: 'serif' | 'sans' | 'mono'): string => {
    switch (family) {
        case 'sans': return "Arial";
        case 'mono': return "Courier New";
        case 'serif': default: return "Times New Roman";
    }
};

const getCssFontFamily = (family: 'serif' | 'sans' | 'mono'): string => {
    switch(family) {
        case 'sans': return "'Inter', sans-serif";
        case 'mono': return "monospace";
        case 'serif': default: return "'Merriweather', serif";
    }
};

/**
 * EXPORT: NATIVE DOCX
 */
export const generateDocx = async (project: BookProject) => {
  if (!project.selectedTitle) return;
  
  const docxLib = window.docx;
  if (!docxLib) {
      alert("DOCX Library not loaded. Please refresh the page.");
      return;
  }

  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, ImageRun, PageBreak, Footer, PageNumber } = docxLib;
  const prefs = project.stylePreferences;
  
  const docFont = getDocxFont(prefs.fontFamily);
  const baseSize = prefs.fontSize * 1.5; // Conversion roughly pt to half-points

  const sectionsChildren: any[] = [];

  // --- 1. TITLE PAGE ---
  
  // Cover Image
  if (project.coverImage) {
    try {
        const imageBlob = b64toBlob(project.coverImage, "image/png");
        const buffer = await imageBlob.arrayBuffer();
        sectionsChildren.push(
            new Paragraph({
                children: [
                    new ImageRun({
                        data: buffer,
                        transformation: { width: 400, height: 600 }, 
                    }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
            })
        );
    } catch (e) { 
        console.error("Error adding cover to docx", e); 
    }
  }

  // Title Text
  sectionsChildren.push(
    new Paragraph({
      children: [
        new TextRun({
            text: project.selectedTitle.title.toUpperCase(),
            bold: true,
            size: 48,
            font: docFont
        })
      ],
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200, before: 400 },
    })
  );

  // Author Name
  if (project.authorName) {
      sectionsChildren.push(
        new Paragraph({
          children: [
            new TextRun({
                text: `By ${project.authorName}`,
                size: 32,
                font: docFont,
                bold: true
            })
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
        })
      );
  }

  // Genre
  sectionsChildren.push(
    new Paragraph({
      children: [
        new TextRun({
            text: `A ${project.genre} Book`,
            size: 24,
            font: docFont
        })
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 800 },
    }),
    new Paragraph({
        children: [new PageBreak()],
    })
  );

  // --- DEDICATION PAGE ---
  if (project.dedication) {
      sectionsChildren.push(
          new Paragraph({
              children: [new TextRun({ text: "" })], 
              spacing: { before: 4000 } // approximate centering vertically
          }),
          new Paragraph({
              children: [
                  new TextRun({
                      text: project.dedication,
                      italics: true,
                      size: 28,
                      font: docFont
                  })
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 800 }
          }),
          new Paragraph({
            children: [new PageBreak()],
          })
      );
  }

  // --- TOC (Non-Fiction) ---
  const isNonFiction = [Genre.SCIENCE, Genre.BUSINESS, Genre.SELF_HELP, Genre.BIOGRAPHY].includes(project.genre);
  
  if (isNonFiction) {
      sectionsChildren.push(
          new Paragraph({
              children: [new TextRun({ text: "Table of Contents", bold: true, size: 32, font: docFont })],
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 }
          })
      );
      for (const chap of project.outline) {
          sectionsChildren.push(
              new Paragraph({
                  children: [new TextRun({ text: `Chapter ${chap.chapterNumber}: ${chap.title}`, size: 24, font: docFont })],
                  spacing: { after: 100 }
              })
          );
      }
      sectionsChildren.push(new Paragraph({ children: [new PageBreak()] }));
  }

  // --- CHAPTERS ---
  for (const chap of project.outline) {
    if (!chap.isGenerated) continue;

    let cleanContent = cleanMarkdown(chap.content || '');
    // Clean redundant title in text
    if (cleanContent.toLowerCase().startsWith(`chapter ${chap.chapterNumber}`)) {
        cleanContent = cleanContent.replace(/chapter \d+[:.]?/i, '').trim();
        if (cleanContent.toLowerCase().startsWith(chap.title.toLowerCase())) {
             cleanContent = cleanContent.substring(chap.title.length).trim();
        }
    }

    sectionsChildren.push(
      new Paragraph({
        children: [
            new TextRun({
                text: `CHAPTER ${chap.chapterNumber}`,
                size: 20,
                color: "666666",
                font: docFont
            })
        ],
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 100 },
      }),
      new Paragraph({
        children: [
            new TextRun({
                text: chap.title,
                bold: true,
                size: 32,
                font: docFont
            })
        ],
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
      })
    );

    if (chap.illustration) {
      try {
        const imageBlob = b64toBlob(chap.illustration, "image/png");
        const buffer = await imageBlob.arrayBuffer();
        sectionsChildren.push(
          new Paragraph({
            children: [
              new ImageRun({
                data: buffer,
                transformation: { width: 300, height: 300 },
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400, before: 200 },
          })
        );
      } catch (e) { console.error("Error adding illustration to docx", e); }
    }

    const paragraphs = cleanContent.split('\n');
    for (const p of paragraphs) {
        if (p.trim()) {
            sectionsChildren.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: p.trim(),
                            font: docFont,
                            size: baseSize, 
                        })
                    ],
                    spacing: { line: 360, after: 200 },
                    indent: { firstLine: 720 }, 
                    alignment: prefs.alignment === 'justify' ? AlignmentType.JUSTIFIED : AlignmentType.LEFT,
                })
            );
        }
    }
    sectionsChildren.push(new Paragraph({ children: [new PageBreak()] }));
  }

  // --- FOOTER ---
  const footer = new Footer({
      children: [
          new Paragraph({
              children: [
                  new TextRun({
                      children: [PageNumber.CURRENT],
                  }),
              ],
              alignment: AlignmentType.CENTER,
          }),
      ],
  });

  try {
      const doc = new Document({
        sections: [
          {
            properties: {},
            footers: {
                default: footer,
            },
            children: sectionsChildren,
          },
        ],
      });

      // Using Packer to generate the blob
      const blob = await Packer.toBlob(doc);
      saveAs(blob, `${getSlug(project.selectedTitle.title)}_manuscript.docx`);
  } catch (err) {
      console.error("DOCX Packaging failed:", err);
      alert("Failed to generate DOCX. Please ensure all chapters are loaded correctly.");
  }
};

/**
 * EXPORT: EPUB
 */
export const generateEpub = async (project: BookProject) => {
  if (!project.selectedTitle) return;
  const zip = new JSZip();
  const title = project.selectedTitle.title;
  const author = project.authorName || "Best-Seller Architect";
  const slug = getSlug(title);
  const uuid = project.id;
  const prefs = project.stylePreferences;

  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });

  zip.folder("META-INF").file("container.xml", `<?xml version="1.0" encoding="UTF-8" ?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);

  const oebps = zip.folder("OEBPS");
  const images = oebps.folder("images");

  let manifestItems = "";
  let spineItems = "";
  let tocItems = "";
  
  const css = `
    body { font-family: ${getCssFontFamily(prefs.fontFamily)}; line-height: 1.6; margin: 0; padding: 1em; font-size: 1em; }
    h1 { text-align: center; margin-top: 2em; page-break-before: always; }
    h2 { text-align: center; margin-bottom: 2em; color: #333; }
    p { text-indent: 1.5em; margin-bottom: 0.5em; text-align: ${prefs.alignment}; }
    img { max-width: 100%; height: auto; display: block; margin: 1em auto; }
    .chapter-number { text-align: center; font-size: 0.8em; text-transform: uppercase; color: #666; margin-top: 4em;}
    .dedication { text-align: center; font-style: italic; margin-top: 40%; margin-bottom: 40%; font-size: 1.2em; }
  `;
  oebps.file("styles.css", css);
  manifestItems += `<item id="css" href="styles.css" media-type="text/css"/>\n`;

  if (project.coverImage) {
      images.file("cover.png", b64toBlob(project.coverImage, "image/png"));
      manifestItems += `<item id="cover-image" href="images/cover.png" media-type="image/png" properties="cover-image"/>\n`;
      const coverHtml = `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd"><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Cover</title><link rel="stylesheet" type="text/css" href="styles.css"/></head><body><div style="text-align:center; height:100%;"><img src="images/cover.png" alt="Cover" style="max-height:100%;"/></div></body></html>`;
      oebps.file("cover.xhtml", coverHtml);
      manifestItems += `<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>\n`;
      spineItems += `<itemref idref="cover"/>\n`;
  }

  // Dedication Page
  if (project.dedication) {
      const dedHtml = `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd"><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Dedication</title><link rel="stylesheet" type="text/css" href="styles.css"/></head><body><div class="dedication"><p>${project.dedication}</p></div></body></html>`;
      oebps.file("dedication.xhtml", dedHtml);
      manifestItems += `<item id="dedication" href="dedication.xhtml" media-type="application/xhtml+xml"/>\n`;
      spineItems += `<itemref idref="dedication"/>\n`;
  }

  // Content Chapters
  project.outline.forEach((chap, index) => {
    const chapFilename = `chapter_${chap.chapterNumber}.xhtml`;
    const chapId = `chap${chap.chapterNumber}`;
    let imgTag = "";
    if (chap.illustration) {
        const imgName = `ill_chap${chap.chapterNumber}.png`;
        images.file(imgName, b64toBlob(chap.illustration, "image/png"));
        manifestItems += `<item id="img_${chapId}" href="images/${imgName}" media-type="image/png"/>\n`;
        imgTag = `<div class="illustration"><img src="images/${imgName}" alt="Illustration"/></div>`;
    }
    const cleanContent = cleanMarkdown(chap.content || '');
    let contentHtml = cleanContent.split('\n').map((p, i) => {
        if (!p.trim()) return "";
        if (i === 0) return `<p><span style="font-size: 3em; float: left; line-height: 0.8; margin-right: 4px;">${p.charAt(0)}</span>${p.slice(1)}</p>`;
        return `<p>${p}</p>`;
    }).join("\n");

    const xhtml = `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd"><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${chap.title}</title><link rel="stylesheet" type="text/css" href="styles.css"/></head><body><div class="chapter-number">Chapter ${chap.chapterNumber}</div><h2>${chap.title}</h2>${imgTag}${contentHtml}</body></html>`;

    oebps.file(chapFilename, xhtml);
    manifestItems += `<item id="${chapId}" href="${chapFilename}" media-type="application/xhtml+xml"/>\n`;
    spineItems += `<itemref idref="${chapId}"/>\n`;
    tocItems += `<navPoint id="navPoint-${index + 1}" playOrder="${index + 1}"><navLabel><text>${chap.title}</text></navLabel><content src="${chapFilename}"/></navPoint>\n`;
  });

  const opf = `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="2.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf"><dc:title>${title}</dc:title><dc:creator opf:role="aut">${author}</dc:creator><dc:language>${project.language.substring(0, 2).toLowerCase()}</dc:language><dc:identifier id="BookId" opf:scheme="UUID">${uuid}</dc:identifier><meta name="cover" content="cover-image" /></metadata><manifest><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>${manifestItems}</manifest><spine toc="ncx">${spineItems}</spine></package>`;
  oebps.file("content.opf", opf);
  const ncx = `<?xml version="1.0" encoding="UTF-8"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="${uuid}"/><meta name="dtb:depth" content="1"/><meta name="dtb:totalPageCount" content="0"/><meta name="dtb:maxPageNumber" content="0"/></head><docTitle><text>${title}</text></docTitle><navMap>${tocItems}</navMap></ncx>`;
  oebps.file("toc.ncx", ncx);

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, `${slug}.epub`);
};

/**
 * EXPORT: PDF NATIVE (jsPDF)
 */
export const generatePdf = async (project: BookProject, _ignored?: string) => {
    if (!project.selectedTitle) return;
    if (!window.jspdf) { alert("PDF Library not loaded."); return; }
    const { jsPDF } = window.jspdf;
    
    // Create Document
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    
    let y = margin;
    const author = project.authorName || "Best-Seller Architect";

    // --- FULL BLEED COVER PAGE ---
    if (project.coverImage) {
        try {
            // Full bleed means 0,0,width,height
            doc.addImage(`data:image/png;base64,${project.coverImage}`, 'PNG', 0, 0, pageWidth, pageHeight);
            
            // Optional: Add text overlay if needed, but usually cover art is enough.
            // If art is pure generation without text, we overlay text:
            doc.setFillColor(0, 0, 0); 
            doc.setGState(new doc.GState({ opacity: 0.6 })); 
            doc.rect(0, pageHeight * 0.7, pageWidth, pageHeight * 0.3, 'F');
            doc.setGState(new doc.GState({ opacity: 1.0 })); 
            doc.setTextColor(255, 255, 255);
            doc.setFont("times", "bold");
            doc.setFontSize(36);
            const title = project.selectedTitle.title.toUpperCase();
            const titleLines = doc.splitTextToSize(title, pageWidth - 40);
            let textY = pageHeight * 0.75;
            doc.text(titleLines, pageWidth / 2, textY, { align: 'center' });
            textY += (titleLines.length * 12) + 10;
            doc.setFontSize(16);
            doc.setFont("times", "italic");
            doc.text(author, pageWidth / 2, textY, { align: 'center' });
        } catch (e) { console.error("Cover Error", e); }
    } else {
        // Fallback text cover
        doc.setFont("times", "bold");
        doc.setFontSize(36);
        doc.text(project.selectedTitle.title.toUpperCase(), pageWidth / 2, 100, { align: 'center' });
    }

    // --- DEDICATION PAGE ---
    if (project.dedication) {
        doc.addPage();
        doc.setTextColor(0, 0, 0);
        doc.setFont("times", "italic");
        doc.setFontSize(14);
        const dedLines = doc.splitTextToSize(project.dedication, contentWidth - 40);
        doc.text(dedLines, pageWidth / 2, pageHeight / 2, { align: 'center' });
    }

    // --- CHAPTERS ---
    const prefs = project.stylePreferences;
    let pdfFont = "times";
    if (prefs.fontFamily === 'sans') pdfFont = "helvetica";
    if (prefs.fontFamily === 'mono') pdfFont = "courier";

    for (const chap of project.outline) {
        if (!chap.isGenerated) continue;
        doc.addPage();
        y = margin + 20;

        // Chapter Header
        doc.setTextColor(0, 0, 0); 
        doc.setFont(pdfFont, "bold");
        doc.setFontSize(10);
        doc.setTextColor(100); 
        doc.text(`CHAPTER ${chap.chapterNumber}`, pageWidth / 2, y, { align: 'center' });
        y += 8;

        doc.setFontSize(22);
        doc.setTextColor(0);
        const chapTitle = doc.splitTextToSize(chap.title, contentWidth);
        doc.text(chapTitle, pageWidth / 2, y, { align: 'center' });
        y += (chapTitle.length * 8) + 15;

        // Illustration
        if (chap.illustration) {
            try {
                const imgProps = doc.getImageProperties(`data:image/png;base64,${chap.illustration}`);
                const ratio = imgProps.height / imgProps.width;
                const maxH = pageHeight * 0.4;
                let imgW = contentWidth;
                let imgH = imgW * ratio;
                if (imgH > maxH) { imgH = maxH; imgW = imgH / ratio; }
                if (y + imgH > pageHeight - margin) { doc.addPage(); y = margin; }
                const x = (pageWidth - imgW) / 2;
                doc.addImage(`data:image/png;base64,${chap.illustration}`, 'PNG', x, y, imgW, imgH);
                y += imgH + 15;
            } catch (e) {}
        }

        // Content Body
        doc.setFont(pdfFont, "normal");
        const ptSize = Math.max(10, prefs.fontSize * 0.75);
        doc.setFontSize(ptSize);
        const lineHeight = ptSize * 0.5; 
        let cleanContent = cleanMarkdown(chap.content || '');
        if (cleanContent.toLowerCase().startsWith(`chapter ${chap.chapterNumber}`)) {
            cleanContent = cleanContent.replace(/chapter \d+[:.]?/i, '').trim();
             if (cleanContent.toLowerCase().startsWith(chap.title.toLowerCase())) {
                 cleanContent = cleanContent.substring(chap.title.length).trim();
            }
        }

        const paragraphs = cleanContent.split('\n');
        for (const p of paragraphs) {
            if (!p.trim()) continue;
            // CRITICAL FIX: To justify in jsPDF, we must use `maxWidth` and `align: 'justify'`
            // Note: splitTextToSize creates an array of lines, but `text` handles wrapping if given maxWidth + justify.
            
            // However, typical jsPDF usage for justification is tricky. 
            // The cleanest way is to pass the whole paragraph string with `maxWidth`
            
            if (y + lineHeight * 3 > pageHeight - margin) { doc.addPage(); y = margin; }
            
            // Calculate height of this paragraph
            const lines = doc.splitTextToSize(p.trim(), contentWidth);
            const blockHeight = lines.length * lineHeight;
            
            if (y + blockHeight > pageHeight - margin) {
                 // Block is too big, must split line by line
                 for (const line of lines) {
                     if (y + lineHeight > pageHeight - margin) { doc.addPage(); y = margin; }
                     // Justify single lines is hard, usually left aligned if split manually.
                     // But we can try passing the line.
                     // A better approach for exact justification across page breaks requires advanced logic.
                     // For now, we print lines. If preference is justify, we try.
                     doc.text(line, margin, y, { 
                         align: prefs.alignment === 'justify' ? 'justify' : 'left', 
                         maxWidth: contentWidth 
                     });
                     y += lineHeight;
                 }
            } else {
                // Print whole block
                 doc.text(p.trim(), margin, y, { 
                     align: prefs.alignment === 'justify' ? 'justify' : 'left', 
                     maxWidth: contentWidth 
                 });
                 y += blockHeight;
            }
            
            y += lineHeight * 0.6; // Paragraph spacing
        }
    }

    // --- PAGE NUMBERS ---
    const totalPages = doc.internal.getNumberOfPages();
    doc.setFont("times", "normal");
    doc.setFontSize(10);
    doc.setTextColor(150); 
    for (let i = 1; i <= totalPages; i++) {
        if (i > 1) { // Skip cover
            doc.setPage(i);
            doc.text(`${i - 1}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
        }
    }
    doc.save(`${getSlug(project.selectedTitle.title)}_print.pdf`);
};

export const generateHtml = (project: BookProject) => {
    if (!project.selectedTitle) return;
    const prefs = project.stylePreferences;
    const slug = getSlug(project.selectedTitle.title);
    const fontFamily = getCssFontFamily(prefs.fontFamily);
    const textAlign = prefs.alignment;
    
    const dedHtml = project.dedication ? `<div class="dedication" style="text-align:center;font-style:italic;margin:4rem 0;"><p>${project.dedication}</p></div>` : '';

    const htmlContent = `<!DOCTYPE html><html lang="${project.language}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${project.selectedTitle.title}</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Merriweather:wght@300;400;700&family=Quicksand:wght@400;600;700&display=swap" rel="stylesheet"><style>body{font-family:${fontFamily};line-height:1.6;color:#1a1a1a;max-width:800px;margin:0 auto;padding:40px 20px;background:#fff;}img{max-width:100%;height:auto;display:block;margin:2rem auto;border-radius:4px;}h1,h2{font-family:${fontFamily};color:#000;text-align:center;}h1{font-size:3em;margin-bottom:0.5em;margin-top:2em;}h2{font-size:2em;margin-top:3em;margin-bottom:1em;border-bottom:1px solid #eee;padding-bottom:0.5em;}p{text-align:${textAlign};margin-bottom:1.2em;font-size:${prefs.fontSize}px;}.cover-container{text-align:center;margin-bottom:4em;}.cover-img{box-shadow:0 10px 30px rgba(0,0,0,0.2);max-width:90%;}.footer{margin-top:5em;text-align:center;font-size:0.8em;color:#888;border-top:1px solid #eee;padding-top:2em;}</style></head><body><div class="cover-container">${project.coverImage?`<img src="data:image/png;base64,${project.coverImage}" alt="Cover" class="cover-img"/>`:''}<h1>${project.selectedTitle.title}</h1><p style="text-align: center">By ${project.authorName || 'Best-Seller Architect'}</p></div>${dedHtml}${project.outline.map(chap => `<div class="chapter"><div class="chapter-num" style="text-align: center; color: #666; margin-top: 4rem;">Chapter ${chap.chapterNumber}</div><h2>${chap.title}</h2>${chap.illustration?`<img src="data:image/png;base64,${chap.illustration}" alt="Illustration"/>`:''}${(chap.content||'').split('\n').map(p => cleanMarkdown(p)?`<p>${cleanMarkdown(p)}</p>`:'').join('')}</div>`).join('')}<div class="footer">Generated by Best-Seller Architect</div></body></html>`;

    const blob = new Blob([htmlContent], { type: "text/html" });
    saveAs(blob, `${slug}.html`);
};

export const downloadBackup = (project: BookProject) => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
    saveAs(blob, `${getSlug(project.selectedTitle!.title || 'project')}.bsa`);
};