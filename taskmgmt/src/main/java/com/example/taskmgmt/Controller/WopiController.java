package com.example.taskmgmt.Controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.taskmgmt.Entity.Document;
import com.example.taskmgmt.Service.DocumentService;
import com.example.taskmgmt.Service.WopiService;

/**
 * WOPI (Web Application Open Platform Interface) Controller
 * Implements Microsoft WOPI protocol for Collabora Online integration
 * 
 * Reference: https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/rest/
 */
@RestController
@RequestMapping("/wopi")
public class WopiController {

    @Autowired
    private DocumentService documentService;

    @Autowired
    private WopiService wopiService;

    /**
     * WOPI CheckFileInfo endpoint
     * Returns metadata about the file
     * 
     * GET /wopi/files/{fileId}?access_token=xxx
     */
    @GetMapping("/files/{fileId}")
    public ResponseEntity<Map<String, Object>> checkFileInfo(
            @PathVariable String fileId,
            @RequestParam("access_token") String accessToken) {
        
        try {
            // Validate token and get document ID
            Long documentId = wopiService.validateTokenAndGetDocumentId(accessToken);
            
            if (!documentId.toString().equals(fileId)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            Document document = documentService.getDocumentById(documentId)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            // Build WOPI CheckFileInfo response
            Map<String, Object> fileInfo = new HashMap<>();
            
            // Required properties
            fileInfo.put("BaseFileName", document.getFileName());
            fileInfo.put("OwnerId", "user1"); // TODO: Replace with actual user ID
            fileInfo.put("Size", document.getFileSize());
            fileInfo.put("UserId", "user1"); // TODO: Replace with actual user ID
            fileInfo.put("Version", document.getUpdatedAt().toEpochSecond(ZoneOffset.UTC));
            
            // File permissions
            fileInfo.put("UserCanWrite", true);
            fileInfo.put("UserCanNotWriteRelative", true);
            fileInfo.put("SupportsUpdate", true);
            fileInfo.put("SupportsLocks", false); // Simple implementation without locking
            
            // User info
            fileInfo.put("UserFriendlyName", "Demo User"); // TODO: Replace with actual user name
            
            // Timestamps (ISO 8601 format)
            DateTimeFormatter formatter = DateTimeFormatter.ISO_INSTANT;
            fileInfo.put("LastModifiedTime", document.getUpdatedAt().toInstant(ZoneOffset.UTC).toString());
            
            return ResponseEntity.ok(fileInfo);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    /**
     * WOPI GetFile endpoint
     * Returns the file content
     * 
     * GET /wopi/files/{fileId}/contents?access_token=xxx
     */
    @GetMapping("/files/{fileId}/contents")
    public ResponseEntity<byte[]> getFile(
            @PathVariable String fileId,
            @RequestParam("access_token") String accessToken) {
        
        try {
            // Validate token and get document ID
            Long documentId = wopiService.validateTokenAndGetDocumentId(accessToken);
            
            if (!documentId.toString().equals(fileId)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            Document document = documentService.getDocumentById(documentId)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            byte[] content = documentService.getDocumentContent(documentId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentLength(content.length);
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(content);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * WOPI PutFile endpoint
     * Saves the file content
     * 
     * POST /wopi/files/{fileId}/contents?access_token=xxx
     * Header: X-WOPI-Override: PUT
     */
    @PostMapping("/files/{fileId}/contents")
    public ResponseEntity<Map<String, Object>> putFile(
            @PathVariable String fileId,
            @RequestParam("access_token") String accessToken,
            @RequestHeader(value = "X-WOPI-Override", required = false) String wopiOverride,
            @RequestBody byte[] content) {
        
        try {
            // Validate WOPI override header
            if (!"PUT".equalsIgnoreCase(wopiOverride)) {
                return ResponseEntity.badRequest().build();
            }

            // Validate token and get document ID
            Long documentId = wopiService.validateTokenAndGetDocumentId(accessToken);
            
            if (!documentId.toString().equals(fileId)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            // Save the file
            documentService.updateDocumentContent(documentId, content);
            
            // Return success response with file info
            Map<String, Object> response = new HashMap<>();
            response.put("Name", "Success");
            response.put("Version", System.currentTimeMillis());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
