# Introduction

Welcome to the Reap Automation API documentation.

## Welcome to Reap Automation API

The Reap Automation API allows you to programmatically create and manage video projects in your Reap studio. Automate your video workflows with powerful AI-driven features including:

- AI Video Clipping: Transform long-form videos into engaging short clips
- Video Reframing: Automatically reframe videos for different aspect ratios
- AI Dubbing: Add voice dubbing in multiple languages
- Caption Generation: Create accurate captions with various styling options

## Core Concepts

### Projects

Projects are the main containers for your video processing tasks. Each project represents a single video processing job with specific configurations and outputs.

### Uploads

Before creating projects, you need to upload your video files to Reap. The API provides secure upload URLs for this purpose.

### Clips

Clips are the output segments generated from your video projects. They can include various enhancements like captions, reframing, and dubbing.

### Presets

Presets are pre-configured caption styles that you can apply to your videos for consistent branding and styling.

## Rate Limits

The Automation API has the following rate limits:

- 10 requests per minute for all endpoints
- Maximum 20 concurrent projects per studio
