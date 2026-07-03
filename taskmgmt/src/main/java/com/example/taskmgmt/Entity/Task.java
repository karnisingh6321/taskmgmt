package com.example.taskmgmt.Entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.ColumnDefault;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

@Table(name = "task")
@Data
@Entity
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column  
    private String taskCode;

    @Column
    private String title;

    @Column
    private String description;

    @Column
    private String priority;

    @ColumnDefault("false")
    private boolean status;

    @Column
    private String assignedTo;

    @Column
    private LocalDateTime dueDate;

    
    @ManyToOne
    @JoinColumn(name = "projectid",nullable = false)
    private Project projectId;
    
}
