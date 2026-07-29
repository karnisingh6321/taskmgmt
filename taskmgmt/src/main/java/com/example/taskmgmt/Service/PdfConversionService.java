package com.example.taskmgmt.Service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.springframework.stereotype.Service;

import java.io.*;

@Service
public class PdfConversionService {

    /**
     * Convert PDF to DOCX format
     * Extracts text from PDF and creates a Word document
     * 
     * @param pdfBytes PDF file as byte array
     * @return DOCX file as byte array
     * @throws IOException if conversion fails
     */
    public byte[] convertPdfToDocx(byte[] pdfBytes) throws IOException {
        // Load PDF document
        try (PDDocument pdfDocument = Loader.loadPDF(pdfBytes)) {
            
            // Extract text from PDF
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(pdfDocument);
            
            // Create Word document
            try (XWPFDocument docx = new XWPFDocument()) {
                
                // Split text into paragraphs (by line breaks)
                String[] paragraphs = text.split("\n");
                
                for (String paragraphText : paragraphs) {
                    if (paragraphText.trim().isEmpty()) {
                        continue; // Skip empty lines
                    }
                    
                    // Create paragraph in Word doc
                    XWPFParagraph paragraph = docx.createParagraph();
                    XWPFRun run = paragraph.createRun();
                    run.setText(paragraphText);
                }
                
                // Convert to byte array
                try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                    docx.write(out);
                    return out.toByteArray();
                }
            }
        }
    }

    /**
     * Check if file is a PDF
     * 
     * @param fileType file extension
     * @return true if PDF
     */
    public boolean isPdf(String fileType) {
        return fileType != null && fileType.equalsIgnoreCase(".pdf");
    }

    /**
     * Generate converted filename
     * Changes extension from .pdf to .docx
     * 
     * @param originalFileName original file name
     * @return new filename with .docx extension
     */
    public String generateDocxFileName(String originalFileName) {
        if (originalFileName.toLowerCase().endsWith(".pdf")) {
            return originalFileName.substring(0, originalFileName.length() - 4) + ".docx";
        }
        return originalFileName + ".docx";
    }
}
