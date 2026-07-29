package com.example.taskmgmt.Repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.taskmgmt.Entity.Document;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    
    Page<Document> findByProjectId_Id(Long projectId, Pageable pageable);
    
    Document getDocumentById(Long id);
}
