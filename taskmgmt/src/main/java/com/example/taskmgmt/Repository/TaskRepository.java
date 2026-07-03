package com.example.taskmgmt.Repository;


import com.example.taskmgmt.Entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskRepository extends JpaRepository<Task, Long> {

    Page<Task> findByProjectId_Id(Long projectId, Pageable pageable);

    Task getTaskById(Long id);

    @Query("SELECT t FROM Task t WHERE t.projectId.id = :projectId " +
            "AND (:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) " +
            "OR LOWER(t.taskCode) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))) " +
            "AND (:status IS NULL OR t.status = :status)")
    Page<Task> searchTasksByProject(
            @Param("projectId") Long projectId,
            @Param("search") String search,
            @Param("status") Boolean status,
            Pageable pageable);

    @Query("SELECT t FROM Task t WHERE " +
            "(:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) " +
            "OR LOWER(t.taskCode) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))) " +
            "AND (:status IS NULL OR t.status = :status)")
    Page<Task> searchAllTasks(
            @Param("search") String search,
            @Param("status") Boolean status,
            Pageable pageable);

}