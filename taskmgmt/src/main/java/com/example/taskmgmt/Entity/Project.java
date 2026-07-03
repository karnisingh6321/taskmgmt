package com.example.taskmgmt.Entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.ColumnDefault;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Table(name = "project")
@Data
@Entity
public class Project {


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String projectCode;

    private String projectName;

    private String description;
    
    private LocalDateTime startDate;

    private LocalDateTime endDate;

    @ColumnDefault("false")
    private boolean status;

  
    
}
