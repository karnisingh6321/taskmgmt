package com.example.taskmgmt.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.example.taskmgmt.Entity.Project;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    Project getProjectById(Long id);

    @Query("SELECT p FROM Project p WHERE " +
           "(:search IS NULL OR LOWER(p.projectName) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) " +
           "OR LOWER(p.projectCode) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))) " +
           "AND (:status IS NULL OR p.status = :status)")
    Page<Project> searchProjects(@Param("search") String search, @Param("status") Boolean status, Pageable pageable);
    
}
