package com.healthtrace;

import org.springframework.boot.SpringApplication;

import com.healthtrace.BackendApplication;

public class TestBackendApplication {

	public static void main(String[] args) {
		SpringApplication.from(BackendApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
