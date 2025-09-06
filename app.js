// Main Application Logic for InfraGenie - Infrastructure Code Generator
class InfrastructureCodeGenerator {
    constructor() {
        this.currentCode = '';
        this.init();
    }

    init() {
        this.bindEventListeners();
        this.updateAdvancedOptionsVisibility();
        this.updateAIDescriptionVisibility();
        this.updateAdvancedOptionsForResourceType();
        this.updateTerraformOptionsVisibility();
        this.updateTfvarsLabel(); // Initialize tfvars label
        this.addEnhancedInteractions();
        this.generatedFiles = {}; // Store multiple generated files
        this.currentFile = 'main'; // Track current viewing file
        this.initializeFileTabs(); // Initialize file tab functionality
    }

    bindEventListeners() {
        // Main generate button
        document.getElementById('generateBtn').addEventListener('click', () => {
            this.generateCode();
        });

        // Copy button
        document.getElementById('copyBtn').addEventListener('click', () => {
            this.copyToClipboard();
        });

        // Download button
        document.getElementById('downloadBtn').addEventListener('click', () => {
            this.downloadCode();
        });

        // Individual file copy/download buttons
        document.getElementById('copyFileBtn').addEventListener('click', () => {
            this.copyCurrentFile();
        });

        document.getElementById('downloadFileBtn').addEventListener('click', () => {
            this.downloadCurrentFile();
        });

        // File tab handlers
        this.initializeFileTabs();

        // Advanced options toggle
        document.getElementById('toggleAdvanced').addEventListener('click', () => {
            this.toggleAdvancedOptions();
        });

        // Resource type change handler
        document.getElementById('resourceType').addEventListener('change', () => {
            this.updateAIDescriptionVisibility();
            this.updateAdvancedOptionsForResourceType();
            this.addVisualFeedback();
        });

        // Template type change handler
        document.getElementById('templateType').addEventListener('change', () => {
            this.updateTerraformOptionsVisibility();
        });

        // Environment change handler
        document.getElementById('environment').addEventListener('change', () => {
            this.updateTfvarsLabel();
        });

        // Form field changes to enable generate button
        const formFields = ['templateType', 'resourceType', 'resourceName', 'environment', 'location'];
        formFields.forEach(fieldId => {
            document.getElementById(fieldId).addEventListener('change', () => {
                this.validateForm();
                this.addVisualFeedback();
            });
        });

        document.getElementById('resourceName').addEventListener('input', () => {
            this.validateForm();
            this.addTypingEffect();
        });



        // Add enhanced hover effects
        this.addHoverEffects();
    }

    addEnhancedInteractions() {
        // Add floating animation to form groups
        const formGroups = document.querySelectorAll('.form-group');
        formGroups.forEach((group, index) => {
            group.style.animationDelay = `${index * 0.1}s`;
            group.classList.add('floating-element');
        });

        // Add pulse effect to generate button when form is valid
        this.addGenerateButtonPulse();

        // Add sparkle effects (less frequent for performance)
        this.addSparkleEffects();
    }

    addGenerateButtonPulse() {
        const generateBtn = document.getElementById('generateBtn');
        const observer = new MutationObserver(() => {
            if (!generateBtn.disabled) {
                generateBtn.classList.add('pulse');
            } else {
                generateBtn.classList.remove('pulse');
            }
        });
        
        observer.observe(generateBtn, { attributes: true, attributeFilter: ['disabled'] });
    }

    addSparkleEffects() {
        // Add sparkle effects to successful operations (less frequent)
        const sparkleElements = ['.config-panel h2', '.output-header h2'];
        sparkleElements.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                this.createSparkleEffect(element);
            }
        });
    }

    createSparkleEffect(element) {
        setInterval(() => {
            const sparkle = document.createElement('div');
            sparkle.style.cssText = `
                position: absolute;
                width: 3px;
                height: 3px;
                background: radial-gradient(circle, #fff 0%, transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                animation: sparkleAnim 1.2s ease-out forwards;
                top: ${Math.random() * 100}%;
                left: ${Math.random() * 100}%;
                z-index: 10;
            `;
            
            if (!document.querySelector('#sparkleStyle')) {
                const style = document.createElement('style');
                style.id = 'sparkleStyle';
                style.textContent = `
                    @keyframes sparkleAnim {
                        0% { opacity: 0; transform: scale(0) rotate(0deg); }
                        50% { opacity: 1; transform: scale(1) rotate(180deg); }
                        100% { opacity: 0; transform: scale(0) rotate(360deg); }
                    }
                `;
                document.head.appendChild(style);
            }
            
            element.style.position = 'relative';
            element.appendChild(sparkle);
            
            setTimeout(() => sparkle.remove(), 1200);
        }, 5000); // Less frequent for better performance
    }

    addHoverEffects() {
        // Enhanced hover effects for interactive elements
        const hoverElements = document.querySelectorAll('input, select, textarea, button');
        hoverElements.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                if (!e.target.disabled) {
                    e.target.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
                }
            });
        });
    }

    addTypingEffect() {
        // Add visual feedback while typing
        const resourceNameField = document.getElementById('resourceName');
        resourceNameField.style.borderColor = '#667eea';
        resourceNameField.style.boxShadow = '0 0 15px rgba(102, 126, 234, 0.3)';
        
        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
            resourceNameField.style.borderColor = '';
            resourceNameField.style.boxShadow = '';
        }, 1000);
    }

    addVisualFeedback() {
        // Add visual feedback when selections change
        const activeElement = document.activeElement;
        if (activeElement && (activeElement.tagName === 'SELECT' || activeElement.tagName === 'INPUT')) {
            this.createRippleEffect(activeElement);
        }
    }

    createRippleEffect(element) {
        const ripple = document.createElement('div');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(102, 126, 234, 0.2) 0%, transparent 70%);
            pointer-events: none;
            animation: rippleAnim 0.6s ease-out;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(0);
            z-index: 1;
        `;
        
        if (!document.querySelector('#rippleStyle')) {
            const style = document.createElement('style');
            style.id = 'rippleStyle';
            style.textContent = `
                @keyframes rippleAnim {
                    to { transform: translate(-50%, -50%) scale(2); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        element.style.position = 'relative';
        element.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }

    validateForm() {
        const resourceName = document.getElementById('resourceName').value.trim();
        const generateBtn = document.getElementById('generateBtn');
        
        if (resourceName.length >= 2) {
            generateBtn.disabled = false;
            generateBtn.classList.add('pulse');
            this.animateSuccess(generateBtn);
        } else {
            generateBtn.disabled = true;
            generateBtn.classList.remove('pulse');
        }
    }

    animateSuccess(element) {
        element.style.transform = 'scale(1.02)';
        setTimeout(() => {
            element.style.transform = '';
        }, 150);
    }

    updateAdvancedOptionsVisibility() {
        const advancedOptions = document.getElementById('advancedOptions');
        const toggleBtn = document.getElementById('toggleAdvanced');
        
        // Ensure advanced options start closed
        advancedOptions.classList.remove('expanded');
        toggleBtn.innerHTML = '<i class="fas fa-chevron-down"></i> Advanced Options';
        toggleBtn.style.background = '';
    }

    updateAIDescriptionVisibility() {
        const resourceType = document.getElementById('resourceType').value;
        const aiDescriptionGroup = document.getElementById('aiDescriptionGroup');
        
        if (resourceType === 'custom') {
            aiDescriptionGroup.style.display = 'block';
            aiDescriptionGroup.classList.add('floating-element');
            // Add glow effect to indicate special functionality
            aiDescriptionGroup.style.background = 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)';
            aiDescriptionGroup.style.border = '1px solid rgba(102, 126, 234, 0.2)';
            aiDescriptionGroup.style.borderRadius = '10px';
            aiDescriptionGroup.style.padding = '12px';
        } else {
            aiDescriptionGroup.style.display = 'none';
            aiDescriptionGroup.style.background = '';
            aiDescriptionGroup.style.border = '';
            aiDescriptionGroup.style.padding = '';
        }
    }

    updateAdvancedOptionsForResourceType() {
        const resourceType = document.getElementById('resourceType').value;
        
        // Hide all resource-specific options first
        const allResourceOptions = document.querySelectorAll('.resource-specific-options');
        allResourceOptions.forEach(option => option.style.display = 'none');
        
        // Hide common options initially
        document.getElementById('backupOption').style.display = 'none';
        document.getElementById('monitoringOption').style.display = 'none';
        document.getElementById('resourceInfoContent').style.display = 'none';
        
        // Resource-specific configurations
        const configs = {
            custom: {
                showOptions: [],
                showCommon: ['backup', 'monitoring'],
                info: {
                    title: '🤖 Custom Infrastructure Information:',
                    items: [
                        '<strong>Purpose:</strong> AI generates custom code based on your description',
                        '<strong>With API Key:</strong> Full AI power using GPT-4 (recommended)',
                        '<strong>Without API Key:</strong> Basic template with your resource name',
                        '<strong>Naming:</strong> Use exact names like "Kallesh-RG-01" in your description',
                        '<strong>Examples:</strong> "Create RG named MyApp-RG", "VM called WebServer-01"'
                    ]
                }
            },
            resource_group: {
                showOptions: [],
                showCommon: ['monitoring'],
                info: {
                    title: '📋 Resource Group Information:',
                    items: [
                        '<strong>Purpose:</strong> Container for other Azure resources',
                        '<strong>Cost:</strong> Free (no charges for resource groups)',
                        '<strong>Monitoring:</strong> Adds Log Analytics for compliance tracking',
                        '<strong>Production:</strong> Includes deletion lock for safety'
                    ]
                }
            },
            vnet: {
                showOptions: ['vnetOptions'],
                showCommon: ['monitoring'],
                info: {
                    title: '📋 Virtual Network Information:',
                    items: [
                        '<strong>Purpose:</strong> Isolated network environment in Azure',
                        '<strong>Cost:</strong> Free for basic VNet, ~$5-10/month for advanced features',
                        '<strong>Address Space:</strong> Choose based on expected number of resources',
                        '<strong>Production:</strong> Includes DDoS protection'
                    ]
                }
            },
            subnet: {
                showOptions: [],
                showCommon: ['monitoring'],
                info: {
                    title: '📋 Subnet Information:',
                    items: [
                        '<strong>Purpose:</strong> Subdivisions within a virtual network',
                        '<strong>Cost:</strong> Free (part of VNet)',
                        '<strong>Tiers:</strong> Creates web, app, data, and management subnets',
                        '<strong>Security:</strong> Service endpoints for secure access'
                    ]
                }
            },
            nsg: {
                showOptions: ['nsgOptions'],
                showCommon: ['monitoring'],
                info: {
                    title: '📋 Network Security Group Information:',
                    items: [
                        '<strong>Purpose:</strong> Firewall rules for network traffic',
                        '<strong>Cost:</strong> Free for NSG rules, ~$2-5/month for flow logs',
                        '<strong>Security:</strong> Controls inbound/outbound traffic',
                        '<strong>Monitoring:</strong> Adds flow logs for traffic analysis'
                    ]
                }
            },
            storage: {
                showOptions: ['storageOptions'],
                showCommon: ['backup', 'monitoring'],
                info: {
                    title: '📋 Storage Account Information:',
                    items: [
                        '<strong>Purpose:</strong> Blob storage, files, queues, and tables',
                        '<strong>Cost:</strong> ~$1-5/month basic, ~$10-20/month with features',
                        '<strong>Redundancy:</strong> LRS (local) vs GRS (geo-redundant)',
                        '<strong>Features:</strong> Includes lifecycle policies and security'
                    ]
                }
            },
            vm: {
                showOptions: ['vmOptions'],
                showCommon: ['backup', 'monitoring'],
                info: {
                    title: '📋 Virtual Machine Information:',
                    items: [
                        '<strong>Purpose:</strong> Compute instance with full OS control',
                        '<strong>Cost:</strong> $13-140+/month depending on size',
                        '<strong>Storage:</strong> Always includes diagnostics storage account',
                        '<strong>Security:</strong> SSH keys, availability sets, and monitoring'
                    ]
                }
            }
        };
        
        const config = configs[resourceType];
        if (config) {
            // Show resource-specific options
            config.showOptions.forEach(optionId => {
                document.getElementById(optionId).style.display = 'block';
            });
            
            // Show common options
            config.showCommon.forEach(commonOption => {
                if (commonOption === 'backup') {
                    document.getElementById('backupOption').style.display = 'block';
                    document.getElementById('backupDescription').textContent = 
                        resourceType === 'vm' ? 'Adds backup vault and VM protection policies' :
                        resourceType === 'storage' ? 'Adds geo-redundant backup storage' :
                        'Adds backup policies and retention';
                }
                if (commonOption === 'monitoring') {
                    document.getElementById('monitoringOption').style.display = 'block';
                    document.getElementById('monitoringDescription').textContent = 
                        resourceType === 'vm' ? 'Adds Log Analytics, VM insights, and Azure Bastion' :
                        resourceType === 'nsg' ? 'Adds NSG flow logs and traffic analytics' :
                        'Adds Log Analytics and diagnostic settings';
                }
            });
            
            // Show resource-specific information
            document.getElementById('infoTitle').textContent = config.info.title;
            const infoItems = [...config.info.items];
            
            // Add Terraform files info if terraform is selected
            const templateType = document.getElementById('templateType').value;
            if (templateType === 'terraform') {
                infoItems.push('📁 Generate additional Terraform files: variables.tf, outputs.tf, and .tfvars files for better organization');
                infoItems.push('🎯 Professional structure: Separates variables, outputs, and values for reusable infrastructure');
            }
            
            document.getElementById('infoList').innerHTML = infoItems.map(item => `<li>${item}</li>`).join('');
            document.getElementById('resourceInfoContent').style.display = 'block';
        }
    }

    updateTerraformOptionsVisibility() {
        const templateType = document.getElementById('templateType').value;
        const terraformOptions = document.getElementById('terraformOptions');
        
        if (templateType === 'terraform') {
            terraformOptions.style.display = 'block';
            this.updateTfvarsLabel(); // Update label when terraform options become visible
        } else {
            terraformOptions.style.display = 'none';
        }
        
        // Refresh resource info to show/hide Terraform files information
        this.updateAdvancedOptionsForResourceType();
    }

    updateTfvarsLabel() {
        const environment = document.getElementById('environment').value;
        const tfvarsLabel = document.getElementById('tfvarsLabel');
        
        if (tfvarsLabel) {
            tfvarsLabel.textContent = `${environment}.tfvars`;
        }
    }

    initializeFileTabs() {
        const fileTabs = document.querySelectorAll('.file-tab');
        fileTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchToFile(tab.dataset.file);
            });
        });
    }

    switchToFile(fileType) {
        // Update active tab
        document.querySelectorAll('.file-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-file="${fileType}"]`).classList.add('active');
        
        this.currentFile = fileType;
        
        // Display the selected file content
        if (this.generatedFiles[fileType]) {
            this.displayFileContent(this.generatedFiles[fileType]);
        }
    }

    displayFileContent(content) {
        const codeOutput = document.getElementById('codeOutput');
        codeOutput.textContent = content;
    }

    toggleAdvancedOptions() {
        const advancedOptions = document.getElementById('advancedOptions');
        const toggleBtn = document.getElementById('toggleAdvanced');
        
        if (advancedOptions.classList.contains('expanded')) {
            // Close advanced options
            advancedOptions.classList.remove('expanded');
            toggleBtn.innerHTML = '<i class="fas fa-chevron-down"></i> Advanced Options';
            toggleBtn.style.background = '';
        } else {
            // Open advanced options
            advancedOptions.classList.add('expanded');
            toggleBtn.innerHTML = '<i class="fas fa-chevron-up"></i> Hide Advanced Options';
            toggleBtn.style.background = 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)';
            
            // Animate individual advanced options with shorter delays
            const advancedFields = advancedOptions.querySelectorAll('.form-group');
            advancedFields.forEach((field, index) => {
                field.style.opacity = '0';
                field.style.transform = 'translateY(15px)';
                setTimeout(() => {
                    field.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
                    field.style.opacity = '1';
                    field.style.transform = 'translateY(0)';
                }, index * 50 + 100); // Faster animation
            });
        }
    }

    async generateCode() {
        this.showLoading(true);
        this.clearStatusMessages();
        this.createProgressIndicator();

        try {
            const config = this.getFormConfiguration();
            
            // Validate configuration
            if (!this.validateConfiguration(config)) {
                return;
            }

            let generatedCode;
            


            // Check if AI enhancement is requested and API key is provided
            if (config.resourceType === 'custom' && config.aiApiKey && config.aiDescription) {
                this.addStatusMessage('🤖 Generating AI-enhanced infrastructure code...', 'info');
                generatedCode = await this.generateWithAI(config);
            } else {
                // Show detailed reason for template fallback
                if (config.resourceType === 'custom') {
                    if (!config.aiApiKey) {
                        this.addStatusMessage('⚠️ No API key provided - using template fallback', 'info');
                    } else if (!config.aiDescription) {
                        this.addStatusMessage('⚠️ No description provided - using template fallback', 'info');
                    }
                } else {
                    this.addStatusMessage('⚡ Generating template-based infrastructure code...', 'info');
                }
                generatedCode = this.generateFromTemplate(config);
            }

            // Generate multiple files for Terraform if options are selected
            if (config.templateType === 'terraform' && this.shouldGenerateMultipleFiles(config)) {
                const allFiles = this.generateTerraformFiles(config, generatedCode);
                this.displayCode(allFiles);
            } else {
                this.displayCode(generatedCode);
            }
            
            this.enableDownloadButtons();
            this.addStatusMessage('✨ Code generated successfully!', 'success');
            this.celebrateSuccess();

        } catch (error) {
            console.error('Generation error:', error);
            this.addStatusMessage(`❌ Error: ${error.message}`, 'error');
            this.animateError();
        } finally {
            this.showLoading(false);
            this.removeProgressIndicator();
        }
    }



    createProgressIndicator() {
        const progressBar = document.createElement('div');
        progressBar.id = 'progressBar';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(90deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
            z-index: 1001;
            transition: width 2s ease-out;
            box-shadow: 0 0 8px rgba(102, 126, 234, 0.5);
        `;
        document.body.appendChild(progressBar);
        
        setTimeout(() => {
            progressBar.style.width = '70%';
        }, 100);
    }

    removeProgressIndicator() {
        const progressBar = document.getElementById('progressBar');
        if (progressBar) {
            progressBar.style.width = '100%';
            setTimeout(() => {
                progressBar.style.opacity = '0';
                setTimeout(() => progressBar.remove(), 300);
            }, 200);
        }
    }

    celebrateSuccess() {
        // Create confetti effect (reduced for performance)
        this.createConfettiEffect();
        
        // Animate the output panel
        const outputPanel = document.querySelector('.output-panel');
        outputPanel.style.transform = 'scale(1.01)';
        outputPanel.style.boxShadow = '0 25px 50px rgba(102, 126, 234, 0.3)';
        
        setTimeout(() => {
            outputPanel.style.transform = '';
            outputPanel.style.boxShadow = '';
        }, 400);
    }

    createConfettiEffect() {
        const colors = ['#667eea', '#764ba2', '#f093fb', '#ffd89b', '#19547b'];
        const confettiCount = 30; // Reduced for better performance
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.cssText = `
                    position: fixed;
                    width: 8px;
                    height: 8px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    top: -10px;
                    left: ${Math.random() * 100}vw;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 1002;
                    animation: confettiFall 2.5s linear forwards;
                `;
                
                if (!document.querySelector('#confettiStyle')) {
                    const style = document.createElement('style');
                    style.id = 'confettiStyle';
                    style.textContent = `
                        @keyframes confettiFall {
                            to {
                                transform: translateY(100vh) rotate(720deg);
                                opacity: 0;
                            }
                        }
                    `;
                    document.head.appendChild(style);
                }
                
                document.body.appendChild(confetti);
                setTimeout(() => confetti.remove(), 2500);
            }, i * 40);
        }
    }

    animateError() {
        const configPanel = document.querySelector('.config-panel');
        configPanel.style.animation = 'shake 0.4s ease-in-out';
        
        if (!document.querySelector('#shakeStyle')) {
            const style = document.createElement('style');
            style.id = 'shakeStyle';
            style.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-3px); }
                    75% { transform: translateX(3px); }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => {
            configPanel.style.animation = '';
        }, 400);
    }

    getFormConfiguration() {
        // Get AI elements
        const aiApiKeyElement = document.getElementById('aiApiKey');
        const aiDescriptionElement = document.getElementById('aiDescription');
        
        const config = {
            templateType: document.getElementById('templateType').value,
            resourceType: document.getElementById('resourceType').value,
            environment: document.getElementById('environment').value,
            resourceName: document.getElementById('resourceName').value.trim(),
            location: document.getElementById('location').value,
            enableBackup: document.getElementById('enableBackup').checked,
            enableMonitoring: document.getElementById('enableMonitoring').checked,
            tags: document.getElementById('tags').value.trim(),
            aiApiKey: aiApiKeyElement ? aiApiKeyElement.value.trim() : '',
            aiDescription: aiDescriptionElement ? aiDescriptionElement.value.trim() : ''
        };

        // Add resource-specific configurations
        const resourceType = config.resourceType;
        
        if (resourceType === 'vm') {
            config.vmSize = document.getElementById('vmSize').value;
        }
        
        if (resourceType === 'storage') {
            config.storageAccountType = document.getElementById('storageAccountType').value;
            config.accessTier = document.getElementById('accessTier').value;
        }
        
        if (resourceType === 'vnet') {
            config.addressSpace = document.getElementById('addressSpace').value;
        }
        
        if (resourceType === 'nsg') {
            const allowedPorts = document.getElementById('allowedPorts');
            config.allowedPorts = Array.from(allowedPorts.selectedOptions).map(option => option.value);
        }

        // Add Terraform file generation options (only for Terraform templates)
        if (config.templateType === 'terraform') {
            config.generateVariables = document.getElementById('generateVariables').checked;
            config.generateOutputs = document.getElementById('generateOutputs').checked;
            config.generateTfvars = document.getElementById('generateTfvars').checked;
        }

        return config;
    }

    validateConfiguration(config) {
        if (!config.resourceName || config.resourceName.length < 2) {
            this.addStatusMessage('❌ Resource name must be at least 2 characters long', 'error');
            return false;
        }

        if (config.resourceType === 'custom') {
            if (!config.aiDescription) {
                this.addStatusMessage('❌ Custom infrastructure requires a description of what you want to create', 'error');
                return false;
            }
            if (!config.aiApiKey) {
                this.addStatusMessage('⚠️ No API key provided. Will use basic template instead of AI generation.', 'info');
                // Don't return false - allow template generation to proceed
            }
        }

        // Validate resource name format
        const nameRegex = /^[a-zA-Z0-9-_]+$/;
        if (!nameRegex.test(config.resourceName)) {
            this.addStatusMessage('❌ Resource name can only contain letters, numbers, hyphens, and underscores', 'error');
            return false;
        }

        return true;
    }

    generateFromTemplate(config) {
        // Check if InfrastructureTemplates is available
        if (typeof InfrastructureTemplates === 'undefined') {
            console.error('InfrastructureTemplates not loaded, using fallback');
            return this.getBasicTemplate(config);
        }
        
        try {
            if (config.templateType === 'terraform') {
                return InfrastructureTemplates.getTerraformTemplate(config.resourceType, config);
            } else {
                return InfrastructureTemplates.getAzureTemplate(config.resourceType, config);
            }
        } catch (error) {
            console.error('Template generation error:', error);
            return this.getBasicTemplate(config);
        }
    }

    getBasicTemplate(config) {
        if (config.templateType === 'terraform') {
            return `# Terraform configuration for ${config.resourceName}
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~>3.0"
    }
  }
}

provider "azurerm" {
  features {}
}

# Resource Group
resource "azurerm_resource_group" "main" {
  name     = "rg-${config.resourceName}-${config.environment}"
  location = "${config.location}"

  tags = {
    Environment = "${config.environment}"
    Project     = "${config.resourceName}"
  }
}

# Output
output "resource_group_id" {
  description = "ID of the resource group"
  value       = azurerm_resource_group.main.id
}`;
        } else {
            return `{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "resourceName": {
      "type": "string",
      "defaultValue": "${config.resourceName}"
    }
  },
  "resources": [
    {
      "type": "Microsoft.Resources/resourceGroups",
      "apiVersion": "2021-04-01",
      "name": "[concat('rg-', parameters('resourceName'), '-${config.environment}')]",
      "location": "${config.location}",
      "tags": {
        "Environment": "${config.environment}",
        "Project": "[parameters('resourceName')]"
      }
    }
  ],
  "outputs": {
    "resourceGroupId": {
      "type": "string",
      "value": "[resourceId('Microsoft.Resources/resourceGroups', concat('rg-', parameters('resourceName'), '-${config.environment}'))]"
    }
  }
}`
        }
    }

    async generateWithAI(config) {
        if (!config.aiApiKey) {
            throw new Error('AI API key is required for AI-enhanced generation');
        }

        const prompt = this.buildAIPrompt(config);
        
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${config.aiApiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an expert infrastructure engineer. Generate clean, production-ready infrastructure code based on user requirements.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 4000,
                    temperature: 0.1
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`AI API Error: ${errorData.error?.message || 'Unknown error'}`);
            }

            const data = await response.json();
            let generatedCode = data.choices[0].message.content;

            // Clean up the response - remove markdown code blocks if present
            generatedCode = generatedCode.replace(/```(?:terraform|hcl|json)?\n?/g, '').replace(/```$/g, '');
            
            return generatedCode.trim();

        } catch (error) {
            // Fallback to template if AI fails
            this.addStatusMessage(`🔄 AI generation failed, falling back to template`, 'info');
            return this.generateFromTemplate(config);
        }
    }

    buildAIPrompt(config) {
        const basePrompt = `Generate ${config.templateType === 'terraform' ? 'Terraform' : 'Azure Resource Manager'} code for the following requirements:

PROJECT CONTEXT:
- Base Project Name: ${config.resourceName}
- Environment: ${config.environment}
- Azure Region: ${config.location}

USER REQUIREMENTS:
${config.aiDescription}

IMPORTANT NAMING INSTRUCTIONS:
- If the user specifies exact resource names in their requirements (like "Kallesh-RG-01"), use those EXACT names
- If no specific names are provided, use Azure naming conventions with the base project name
- Always respect user-specified names over conventions

Additional Configuration:
- VM Size (if applicable): ${config.vmSize || 'Standard_B2s'}
- Enable Backup: ${config.enableBackup}
- Enable Monitoring: ${config.enableMonitoring}
- Tags: ${config.tags || 'Environment and project tags'}

GENERATION REQUIREMENTS:
1. Use EXACT resource names when specified by user
2. Follow Azure best practices for security and configuration
3. Include appropriate dependencies and relationships
4. Add proper tagging for all resources
5. Include helpful outputs

${config.templateType === 'terraform' ? 
    'TERRAFORM REQUIREMENTS: Use azurerm provider ~>3.0, include provider configuration, use variables where appropriate, and provide outputs for key resource identifiers.' :
    'ARM TEMPLATE REQUIREMENTS: Generate valid Azure Resource Manager JSON with proper schema, parameters, variables, resources, and outputs.'}

EXAMPLE: If user says "create RG named Kallesh-RG-01", the resource should be named exactly "Kallesh-RG-01", not "rg-project-env".

Return only the code, no explanations or markdown formatting.`;

        return basePrompt;
    }

    displayCode(codeOrFiles) {
        const fileTabs = document.getElementById('fileTabs');
        const fileActions = document.getElementById('fileActions');
        const codeOutput = document.getElementById('codeOutput');
        
        if (typeof codeOrFiles === 'string') {
            // Single file (legacy mode)
            this.currentCode = codeOrFiles;
            this.generatedFiles = { main: codeOrFiles };
            fileTabs.style.display = 'none';
            fileActions.style.display = 'none';
            
            codeOutput.style.opacity = '0';
            codeOutput.textContent = codeOrFiles;
            
            setTimeout(() => {
                codeOutput.style.transition = 'opacity 0.4s ease-in-out';
                codeOutput.style.opacity = '1';
                codeOutput.scrollTop = 0;
            }, 100);
        } else {
            // Multiple files
            this.generatedFiles = codeOrFiles;
            this.currentCode = codeOrFiles.main || Object.values(codeOrFiles)[0];
            
            // Show file tabs and actions
            fileTabs.style.display = 'flex';
            fileActions.style.display = 'flex';
            
            // Clear any existing dynamic tabs
            document.querySelectorAll('.file-tab[data-dynamic]').forEach(tab => tab.remove());
            
            // Create tabs for all generated files
            Object.keys(codeOrFiles).forEach(fileType => {
                if (!document.querySelector(`[data-file="${fileType}"]`)) {
                    // Create dynamic tab for files not in HTML (like environment-specific tfvars)
                    const tab = document.createElement('button');
                    tab.className = 'file-tab';
                    tab.dataset.file = fileType;
                    tab.dataset.dynamic = 'true';
                    
                    // Set tab label based on file type
                    if (fileType.endsWith('tfvars')) {
                        const env = fileType.replace('tfvars', '');
                        tab.innerHTML = `⚙️ ${env}.tfvars`;
                    } else {
                        tab.innerHTML = `📄 ${this.getFileName(fileType)}`;
                    }
                    
                    // Add click handler
                    tab.addEventListener('click', () => this.switchToFile(fileType));
                    
                    fileTabs.appendChild(tab);
                }
            });
            
            // Update tab visibility based on generated files
            document.querySelectorAll('.file-tab').forEach(tab => {
                const fileType = tab.dataset.file;
                if (codeOrFiles[fileType]) {
                    tab.style.display = 'block';
                } else {
                    tab.style.display = 'none';
                }
            });
            
            // Set the first available file as active
            const firstFileType = Object.keys(codeOrFiles)[0];
            this.switchToFile(firstFileType);
        }
    }

    shouldGenerateMultipleFiles(config) {
        return config.generateVariables || config.generateOutputs || config.generateTfvars;
    }

    generateTerraformFiles(config, mainCode) {
        const files = {
            main: mainCode
        };

        if (config.generateVariables) {
            files.variables = this.generateVariablesTf(config);
        }

        if (config.generateOutputs) {
            files.outputs = this.generateOutputsTf(config);
        }

        if (config.generateTfvars) {
            files[`${config.environment}tfvars`] = this.generateEnvironmentTfvars(config);
        }

        return files;
    }

    generateVariablesTf(config) {
        const vars = [];
        
        // Common variables
        vars.push(`# Variables for ${config.resourceName} infrastructure`);
        vars.push('');
        
        vars.push('variable "resource_name" {');
        vars.push('  description = "Base name for all resources"');
        vars.push('  type        = string');
        vars.push(`  default     = "${config.resourceName}"`);
        vars.push('}');
        vars.push('');
        
        vars.push('variable "environment" {');
        vars.push('  description = "Environment name (dev, uat, prod)"');
        vars.push('  type        = string');
        vars.push(`  default     = "${config.environment}"`);
        vars.push('  validation {');
        vars.push('    condition = contains(["dev", "uat", "prod"], var.environment)');
        vars.push('    error_message = "Environment must be dev, uat, or prod."');
        vars.push('  }');
        vars.push('}');
        vars.push('');
        
        vars.push('variable "location" {');
        vars.push('  description = "Azure region for resources"');
        vars.push('  type        = string');
        vars.push(`  default     = "${config.location}"`);
        vars.push('}');
        vars.push('');
        
        // Resource-specific variables
        if (config.resourceType === 'vm') {
            vars.push('variable "vm_size" {');
            vars.push('  description = "Size of the Virtual Machine"');
            vars.push('  type        = string');
            vars.push(`  default     = "${config.vmSize || 'Standard_B2s'}"`);
            vars.push('}');
            vars.push('');
        }
        
        if (config.resourceType === 'storage') {
            vars.push('variable "storage_account_type" {');
            vars.push('  description = "Type of storage account"');
            vars.push('  type        = string');
            vars.push(`  default     = "${config.storageAccountType || 'Standard_LRS'}"`);
            vars.push('}');
            vars.push('');
            
            vars.push('variable "access_tier" {');
            vars.push('  description = "Access tier for blob storage"');
            vars.push('  type        = string');
            vars.push(`  default     = "${config.accessTier || 'Hot'}"`);
            vars.push('}');
            vars.push('');
        }
        
        if (config.resourceType === 'vnet') {
            vars.push('variable "address_space" {');
            vars.push('  description = "Address space for the virtual network"');
            vars.push('  type        = list(string)');
            vars.push(`  default     = ["${config.addressSpace || '10.0.0.0/16'}"]`);
            vars.push('}');
            vars.push('');
        }
        
        vars.push('variable "tags" {');
        vars.push('  description = "Tags to apply to all resources"');
        vars.push('  type        = map(string)');
        vars.push('  default = {');
        
        if (config.tags) {
            const tags = config.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
            tags.forEach(tag => {
                const [key, value] = tag.includes('=') ? tag.split('=') : [tag, tag];
                vars.push(`    "${key.trim()}" = "${value.trim()}"`);
            });
        } else {
            vars.push(`    "Environment" = var.environment`);
            vars.push(`    "Project"     = var.resource_name`);
        }
        
        vars.push('  }');
        vars.push('}');
        
        return vars.join('\n');
    }

    generateOutputsTf(config) {
        const outputs = [];
        
        outputs.push(`# Comprehensive outputs for ${config.resourceName} infrastructure`);
        outputs.push('# All detailed outputs are in this file to keep main.tf clean');
        outputs.push('');
        
        // Common outputs for all resource types
        outputs.push('output "resource_group_name" {');
        outputs.push('  description = "Name of the resource group"');
        outputs.push('  value       = azurerm_resource_group.main.name');
        outputs.push('}');
        outputs.push('');
        
        outputs.push('output "resource_group_location" {');
        outputs.push('  description = "Location of the resource group"');
        outputs.push('  value       = azurerm_resource_group.main.location');
        outputs.push('}');
        outputs.push('');
        
        outputs.push('output "resource_group_id" {');
        outputs.push('  description = "ID of the resource group"');
        outputs.push('  value       = azurerm_resource_group.main.id');
        outputs.push('}');
        outputs.push('');
        
        // Resource-specific outputs
        if (config.resourceType === 'vm') {
            // VM comprehensive outputs
            outputs.push('# Virtual Machine Outputs');
            outputs.push('output "vm_id" {');
            outputs.push('  description = "ID of the virtual machine"');
            outputs.push('  value       = azurerm_linux_virtual_machine.main.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vm_name" {');
            outputs.push('  description = "Name of the virtual machine"');
            outputs.push('  value       = azurerm_linux_virtual_machine.main.name');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vm_private_ip" {');
            outputs.push('  description = "Private IP address of the VM"');
            outputs.push('  value       = azurerm_network_interface.main.private_ip_address');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vm_public_ip" {');
            outputs.push('  description = "Public IP address of the VM"');
            outputs.push('  value       = azurerm_public_ip.vm.ip_address');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vm_fqdn" {');
            outputs.push('  description = "Fully qualified domain name of the VM"');
            outputs.push('  value       = azurerm_public_ip.vm.fqdn');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "ssh_connection_command" {');
            outputs.push('  description = "SSH command to connect to the VM"');
            outputs.push('  value       = "ssh azureuser@${azurerm_public_ip.vm.ip_address}"');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vm_admin_password" {');
            outputs.push('  description = "VM admin password (if using password authentication)"');
            outputs.push('  value       = random_password.vm_password.result');
            outputs.push('  sensitive   = true');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('# Network Interface Outputs');
            outputs.push('output "network_interface_id" {');
            outputs.push('  description = "ID of the network interface"');
            outputs.push('  value       = azurerm_network_interface.main.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "network_security_group_id" {');
            outputs.push('  description = "ID of the network security group"');
            outputs.push('  value       = azurerm_network_security_group.vm.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('# Storage Account Outputs (for diagnostics)');
            outputs.push('output "vm_diagnostics_storage_account_name" {');
            outputs.push('  description = "Name of the VM diagnostics storage account"');
            outputs.push('  value       = azurerm_storage_account.vm_diagnostics.name');
            outputs.push('}');
            outputs.push('');
        }
        
        if (config.resourceType === 'storage') {
            // Storage comprehensive outputs
            outputs.push('# Storage Account Outputs');
            outputs.push('output "storage_account_id" {');
            outputs.push('  description = "ID of the storage account"');
            outputs.push('  value       = azurerm_storage_account.main.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "storage_account_name" {');
            outputs.push('  description = "Name of the storage account"');
            outputs.push('  value       = azurerm_storage_account.main.name');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "storage_account_primary_blob_endpoint" {');
            outputs.push('  description = "Primary blob endpoint of the storage account"');
            outputs.push('  value       = azurerm_storage_account.main.primary_blob_endpoint');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "storage_account_primary_web_endpoint" {');
            outputs.push('  description = "Primary web endpoint of the storage account"');
            outputs.push('  value       = azurerm_storage_account.main.primary_web_endpoint');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "storage_account_primary_access_key" {');
            outputs.push('  description = "Primary access key for the storage account"');
            outputs.push('  value       = azurerm_storage_account.main.primary_access_key');
            outputs.push('  sensitive   = true');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "storage_account_secondary_access_key" {');
            outputs.push('  description = "Secondary access key for the storage account"');
            outputs.push('  value       = azurerm_storage_account.main.secondary_access_key');
            outputs.push('  sensitive   = true');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "storage_account_connection_string" {');
            outputs.push('  description = "Connection string for the storage account"');
            outputs.push('  value       = azurerm_storage_account.main.primary_connection_string');
            outputs.push('  sensitive   = true');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('# Blob Containers');
            outputs.push('output "blob_containers" {');
            outputs.push('  description = "Map of created blob containers"');
            outputs.push('  value = {');
            outputs.push('    data    = azurerm_storage_container.data.name');
            outputs.push('    backups = azurerm_storage_container.backups.name');
            outputs.push('    logs    = azurerm_storage_container.logs.name');
            outputs.push('    web     = azurerm_storage_container.web.name');
            outputs.push('  }');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('# File Share');
            outputs.push('output "file_share_name" {');
            outputs.push('  description = "Name of the file share"');
            outputs.push('  value       = azurerm_storage_share.main.name');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "file_share_url" {');
            outputs.push('  description = "URL of the file share"');
            outputs.push('  value       = azurerm_storage_share.main.url');
            outputs.push('}');
            outputs.push('');
        }
        
        if (config.resourceType === 'vnet') {
            // VNet comprehensive outputs
            outputs.push('# Virtual Network Outputs');
            outputs.push('output "vnet_id" {');
            outputs.push('  description = "ID of the virtual network"');
            outputs.push('  value       = azurerm_virtual_network.main.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vnet_name" {');
            outputs.push('  description = "Name of the virtual network"');
            outputs.push('  value       = azurerm_virtual_network.main.name');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vnet_address_space" {');
            outputs.push('  description = "Address space of the virtual network"');
            outputs.push('  value       = azurerm_virtual_network.main.address_space');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vnet_location" {');
            outputs.push('  description = "Location of the virtual network"');
            outputs.push('  value       = azurerm_virtual_network.main.location');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "vnet_guid" {');
            outputs.push('  description = "GUID of the virtual network"');
            outputs.push('  value       = azurerm_virtual_network.main.guid');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('# DNS Servers');
            outputs.push('output "vnet_dns_servers" {');
            outputs.push('  description = "DNS servers configured for the virtual network"');
            outputs.push('  value       = azurerm_virtual_network.main.dns_servers');
            outputs.push('}');
            outputs.push('');
        }
        
        if (config.resourceType === 'subnet') {
            // Subnet comprehensive outputs
            outputs.push('# Subnet Outputs');
            outputs.push('output "subnet_web_id" {');
            outputs.push('  description = "ID of the web tier subnet"');
            outputs.push('  value       = azurerm_subnet.web.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "subnet_app_id" {');
            outputs.push('  description = "ID of the app tier subnet"');
            outputs.push('  value       = azurerm_subnet.app.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "subnet_data_id" {');
            outputs.push('  description = "ID of the data tier subnet"');
            outputs.push('  value       = azurerm_subnet.data.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "subnet_management_id" {');
            outputs.push('  description = "ID of the management subnet"');
            outputs.push('  value       = azurerm_subnet.management.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('# Subnet Address Prefixes');
            outputs.push('output "subnet_address_prefixes" {');
            outputs.push('  description = "Map of subnet address prefixes"');
            outputs.push('  value = {');
            outputs.push('    web        = azurerm_subnet.web.address_prefixes[0]');
            outputs.push('    app        = azurerm_subnet.app.address_prefixes[0]');
            outputs.push('    data       = azurerm_subnet.data.address_prefixes[0]');
            outputs.push('    management = azurerm_subnet.management.address_prefixes[0]');
            outputs.push('  }');
            outputs.push('}');
            outputs.push('');
        }
        
        if (config.resourceType === 'nsg') {
            // NSG comprehensive outputs
            outputs.push('# Network Security Group Outputs');
            outputs.push('output "nsg_web_id" {');
            outputs.push('  description = "ID of the web tier NSG"');
            outputs.push('  value       = azurerm_network_security_group.web.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "nsg_app_id" {');
            outputs.push('  description = "ID of the app tier NSG"');
            outputs.push('  value       = azurerm_network_security_group.app.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "nsg_data_id" {');
            outputs.push('  description = "ID of the data tier NSG"');
            outputs.push('  value       = azurerm_network_security_group.data.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('output "nsg_management_id" {');
            outputs.push('  description = "ID of the management NSG"');
            outputs.push('  value       = azurerm_network_security_group.management.id');
            outputs.push('}');
            outputs.push('');
            
            outputs.push('# NSG Rules Summary');
            outputs.push('output "nsg_rules_summary" {');
            outputs.push('  description = "Summary of NSG rules created"');
            outputs.push('  value = {');
            outputs.push('    web_tier_ports = ["80", "443"]');
            outputs.push('    app_tier_ports = ["8080", "8443"]');
            outputs.push('    data_tier_ports = ["1433", "3306", "5432"]');
            outputs.push('    management_ports = ["22", "3389"]');
            outputs.push('  }');
            outputs.push('}');
            outputs.push('');
        }
        
        if (config.resourceType === 'resource_group') {
            // Additional Resource Group specific outputs
            outputs.push('# Resource Group Tags');
            outputs.push('output "resource_group_tags" {');
            outputs.push('  description = "Tags applied to the resource group"');
            outputs.push('  value       = azurerm_resource_group.main.tags');
            outputs.push('}');
            outputs.push('');
        }
        
        // Common infrastructure outputs
        outputs.push('# Infrastructure Metadata');
        outputs.push('output "environment" {');
        outputs.push('  description = "Environment name"');
        outputs.push(`  value       = "${config.environment}"`);
        outputs.push('}');
        outputs.push('');
        
        outputs.push('output "project_name" {');
        outputs.push('  description = "Project name"');
        outputs.push(`  value       = "${config.resourceName}"`);
        outputs.push('}');
        outputs.push('');
        
        outputs.push('output "azure_region" {');
        outputs.push('  description = "Azure region where resources are deployed"');
        outputs.push(`  value       = "${config.location}"`);
        outputs.push('}');
        outputs.push('');
        
        // Creation timestamp
        outputs.push('output "deployment_timestamp" {');
        outputs.push('  description = "Timestamp when the infrastructure was deployed"');
        outputs.push('  value       = timestamp()');
        outputs.push('}');
        
        return outputs.join('\n');
    }

    generateTerraformTfvars(config) {
        const tfvars = [];
        
        tfvars.push(`# Terraform variables for ${config.resourceName} infrastructure`);
        tfvars.push('');
        
        tfvars.push(`resource_name = "${config.resourceName}"`);
        tfvars.push(`environment   = "${config.environment}"`);
        tfvars.push(`location      = "${config.location}"`);
        tfvars.push('');
        
        // Resource-specific variables
        if (config.resourceType === 'vm') {
            tfvars.push(`vm_size = "${config.vmSize || 'Standard_B2s'}"`);
        }
        
        if (config.resourceType === 'storage') {
            tfvars.push(`storage_account_type = "${config.storageAccountType || 'Standard_LRS'}"`);
            tfvars.push(`access_tier          = "${config.accessTier || 'Hot'}"`);
        }
        
        if (config.resourceType === 'vnet') {
            tfvars.push(`address_space = ["${config.addressSpace || '10.0.0.0/16'}"]`);
        }
        
        tfvars.push('');
        tfvars.push('tags = {');
        
        if (config.tags) {
            const tags = config.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
            tags.forEach(tag => {
                const [key, value] = tag.includes('=') ? tag.split('=') : [tag, tag];
                tfvars.push(`  "${key.trim()}" = "${value.trim()}"`);
            });
        } else {
            tfvars.push(`  "Environment" = "${config.environment}"`);
            tfvars.push(`  "Project"     = "${config.resourceName}"`);
        }
        
        tfvars.push('}');
        
        return tfvars.join('\n');
    }

    generateEnvironmentTfvars(config) {
        const tfvars = [];
        const env = config.environment;
        
        tfvars.push(`# ${this.getEnvironmentDisplayName(env)} environment variables for ${config.resourceName}`);
        tfvars.push('');
        
        tfvars.push(`resource_name = "${config.resourceName}"`);
        tfvars.push(`environment   = "${env}"`);
        tfvars.push(`location      = "${config.location}"`);
        tfvars.push('');
        
        // Environment-specific configurations
        if (config.resourceType === 'vm') {
            const vmSize = this.getEnvironmentVMSize(env, config.vmSize);
            tfvars.push(`vm_size = "${vmSize}"`);
        }
        
        if (config.resourceType === 'storage') {
            const storageConfig = this.getEnvironmentStorageConfig(env, config);
            tfvars.push(`storage_account_type = "${storageConfig.accountType}"`);
            tfvars.push(`access_tier          = "${storageConfig.accessTier}"`);
        }
        
        if (config.resourceType === 'vnet') {
            const addressSpace = this.getEnvironmentAddressSpace(env, config.addressSpace);
            tfvars.push(`address_space = ["${addressSpace}"]`);
        }
        
        tfvars.push('');
        tfvars.push('tags = {');
        tfvars.push(`  "Environment" = "${env}"`);
        tfvars.push(`  "Project"     = "${config.resourceName}"`);
        tfvars.push(`  "Purpose"     = "${this.getEnvironmentPurpose(env)}"`);
        tfvars.push('}');
        
        return tfvars.join('\n');
    }

    getEnvironmentDisplayName(env) {
        const names = {
            'dev': 'Development',
            'uat': 'UAT',
            'prod': 'Production'
        };
        return names[env] || env;
    }

    getEnvironmentVMSize(env, defaultSize) {
        if (env === 'dev') return 'Standard_B1s';
        if (env === 'uat') return 'Standard_B2s';
        if (env === 'prod') return defaultSize || 'Standard_D2s_v3';
        return defaultSize || 'Standard_B2s';
    }

    getEnvironmentStorageConfig(env, config) {
        if (env === 'dev') {
            return { accountType: 'Standard_LRS', accessTier: 'Hot' };
        }
        if (env === 'uat') {
            return { accountType: 'Standard_LRS', accessTier: config.accessTier || 'Hot' };
        }
        if (env === 'prod') {
            return { 
                accountType: config.storageAccountType || 'Standard_GRS', 
                accessTier: config.accessTier || 'Hot' 
            };
        }
        return { 
            accountType: config.storageAccountType || 'Standard_LRS', 
            accessTier: config.accessTier || 'Hot' 
        };
    }

    getEnvironmentAddressSpace(env, defaultSpace) {
        if (env === 'dev') return '10.1.0.0/16';
        if (env === 'uat') return '10.2.0.0/16';
        if (env === 'prod') return defaultSpace || '10.0.0.0/16';
        return defaultSpace || '10.0.0.0/16';
    }

    getEnvironmentPurpose(env) {
        const purposes = {
            'dev': 'development',
            'uat': 'testing',
            'prod': 'production'
        };
        return purposes[env] || env;
    }

    copyCurrentFile() {
        const currentFileContent = this.generatedFiles[this.currentFile];
        if (currentFileContent) {
            navigator.clipboard.writeText(currentFileContent).then(() => {
                this.addStatusMessage(`📋 ${this.getFileName(this.currentFile)} copied to clipboard!`, 'success');
            }).catch(() => {
                this.addStatusMessage('❌ Failed to copy to clipboard', 'error');
            });
        }
    }

    downloadCurrentFile() {
        const currentFileContent = this.generatedFiles[this.currentFile];
        if (currentFileContent) {
            const fileName = this.getFileName(this.currentFile);
            this.downloadFile(currentFileContent, fileName);
            this.addStatusMessage(`💾 Downloaded ${fileName}`, 'success');
        }
    }

    getFileName(fileType) {
        const fileNames = {
            main: 'main.tf',
            variables: 'variables.tf',
            outputs: 'outputs.tf',
            tfvars: 'terraform.tfvars'
        };
        
        // Handle environment-specific tfvars files
        if (fileType.endsWith('tfvars')) {
            const env = fileType.replace('tfvars', '');
            if (env) {
                return `${env}.tfvars`;
            }
        }
        
        return fileNames[fileType] || `${fileType}.tf`;
    }

    downloadFile(content, filename) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    }

    enableDownloadButtons() {
        const copyBtn = document.getElementById('copyBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const copyFileBtn = document.getElementById('copyFileBtn');
        const downloadFileBtn = document.getElementById('downloadFileBtn');
        
        copyBtn.disabled = false;
        downloadBtn.disabled = false;
        
        // Update button text based on file count
        const fileCount = Object.keys(this.generatedFiles).length;
        if (fileCount > 1) {
            copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy All Files';
            downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download All Files';
            
            // Enable individual file buttons
            if (copyFileBtn) copyFileBtn.disabled = false;
            if (downloadFileBtn) downloadFileBtn.disabled = false;
        } else {
            copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy';
            downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download';
        }
        
        // Add success animation
        [copyBtn, downloadBtn].forEach(btn => {
            btn.style.transform = 'scale(1.03)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 200);
        });
    }

    copyToClipboard() {
        let contentToCopy = '';
        let successMessage = '';

        if (Object.keys(this.generatedFiles).length > 1) {
            // Multiple files - copy all with file separators
            contentToCopy = Object.entries(this.generatedFiles)
                .map(([fileType, content]) => {
                    const fileName = this.getFileName(fileType);
                    return `# ============================================\n# ${fileName}\n# ============================================\n\n${content}`;
                })
                .join('\n\n');
            successMessage = `📋 All ${Object.keys(this.generatedFiles).length} files copied to clipboard!`;
        } else {
            // Single file
            if (!this.currentCode) {
                this.addStatusMessage('❌ No code to copy', 'error');
                return;
            }
            contentToCopy = this.currentCode;
            successMessage = '📋 Code copied to clipboard!';
        }

        navigator.clipboard.writeText(contentToCopy).then(() => {
            this.addStatusMessage(successMessage, 'success');
            
            // Enhanced visual feedback
            const copyBtn = document.getElementById('copyBtn');
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyBtn.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
            copyBtn.style.color = 'white';
            copyBtn.style.transform = 'scale(1.05)';
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.style.background = '';
                copyBtn.style.color = '';
                copyBtn.style.transform = '';
            }, 2000);
        }).catch(err => {
            this.addStatusMessage('❌ Failed to copy to clipboard', 'error');
        });
    }

    downloadCode() {
        if (Object.keys(this.generatedFiles).length > 1) {
            // Multiple files - download all individually
            this.downloadAllFiles();
        } else {
            // Single file
            if (!this.currentCode) {
                this.addStatusMessage('❌ No code to download', 'error');
                return;
            }

            const config = this.getFormConfiguration();
            const extension = config.templateType === 'terraform' ? 'tf' : 'json';
            const filename = `${config.resourceName}-${config.environment}-${config.resourceType}.${extension}`;
            
            this.downloadFile(this.currentCode, filename);
            this.addStatusMessage(`💾 Downloaded as ${filename}`, 'success');
            this.animateDownloadButton();
        }
    }

    downloadAllFiles() {
        const config = this.getFormConfiguration();
        const files = Object.entries(this.generatedFiles);
        let downloadCount = 0;
        
        // Download each file with a slight delay to avoid browser blocking
        files.forEach(([fileType, content], index) => {
            const fileName = this.getFileName(fileType);
            
            setTimeout(() => {
                this.downloadFile(content, fileName);
                downloadCount++;
                
                // Show completion message when all files are downloaded
                if (downloadCount === files.length) {
                    this.addStatusMessage(`📦 Downloaded ${downloadCount} files successfully!`, 'success');
                    this.animateDownloadButton();
                }
            }, index * 300); // 300ms delay between downloads
        });
        
        // Show immediate feedback
        this.addStatusMessage(`🚀 Downloading ${files.length} files...`, 'info');
    }

    animateDownloadButton() {
        const downloadBtn = document.getElementById('downloadBtn');
        downloadBtn.style.transform = 'scale(1.05)';
        downloadBtn.style.background = 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)';
        downloadBtn.style.color = 'white';
        
        setTimeout(() => {
            downloadBtn.style.transform = '';
            downloadBtn.style.background = '';
            downloadBtn.style.color = '';
        }, 1000);
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        overlay.style.display = show ? 'flex' : 'none';
        
        const generateBtn = document.getElementById('generateBtn');
        generateBtn.disabled = show;
        
        if (show) {
            generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
            generateBtn.style.background = 'linear-gradient(135deg, #a0aec0 0%, #718096 100%)';
        } else {
            generateBtn.innerHTML = '🧞‍♂️ Generate Infrastructure Code';
            generateBtn.style.background = '';
        }
    }

    addStatusMessage(message, type) {
        const statusContainer = document.getElementById('statusMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `status-message status-${type}`;
        
        const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
        messageDiv.innerHTML = `<i class="fas fa-${icon}"></i> ${message}`;
        
        statusContainer.appendChild(messageDiv);
        
        // Auto-remove success and info messages after 4 seconds
        if (type !== 'error') {
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.style.opacity = '0';
                    messageDiv.style.transform = 'translateX(20px)';
                    setTimeout(() => {
                        if (messageDiv.parentNode) {
                            messageDiv.parentNode.removeChild(messageDiv);
                        }
                    }, 300);
                }
            }, 4000);
        }
        
        // Scroll to show the message
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    clearStatusMessages() {
        const statusContainer = document.getElementById('statusMessages');
        const messages = statusContainer.querySelectorAll('.status-message');
        messages.forEach(message => {
            message.style.opacity = '0';
            message.style.transform = 'translateX(20px)';
            setTimeout(() => {
                if (message.parentNode) {
                    message.parentNode.removeChild(message);
                }
            }, 300);
        });
    }
}

// Enhanced functionality for better UX
class UIEnhancements {
    static init() {
        this.setupFormValidation();
        this.setupTooltips();
        this.setupKeyboardShortcuts();
        this.setupParallaxEffects();
        this.setupThemeTransitions();
        this.setupResponsiveHandling();
    }

    static setupFormValidation() {
        // Real-time validation feedback with enhanced visuals
        const resourceNameField = document.getElementById('resourceName');
        resourceNameField.addEventListener('input', (e) => {
            const value = e.target.value;
            const isValid = /^[a-zA-Z0-9-_]*$/.test(value) && value.length >= 2;
            
            if (value.length > 0 && !isValid) {
                e.target.style.borderColor = '#fc8181';
                e.target.style.boxShadow = '0 0 15px rgba(252, 129, 129, 0.3)';
                this.showValidationTooltip(e.target, 'Only letters, numbers, hyphens, and underscores allowed');
            } else if (isValid) {
                e.target.style.borderColor = '#68d391';
                e.target.style.boxShadow = '0 0 15px rgba(104, 211, 145, 0.3)';
                this.hideValidationTooltip(e.target);
            } else {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = '';
                this.hideValidationTooltip(e.target);
            }
        });

        // Tags validation with enhanced feedback
        const tagsField = document.getElementById('tags');
        tagsField.addEventListener('blur', (e) => {
            const value = e.target.value.trim();
            if (value && value !== '') {
                try {
                    JSON.parse(value);
                    e.target.style.borderColor = '#68d391';
                    e.target.style.boxShadow = '0 0 15px rgba(104, 211, 145, 0.3)';
                    this.showValidationTooltip(e.target, 'Valid JSON format ✓', 'success');
                } catch (error) {
                    e.target.style.borderColor = '#fc8181';
                    e.target.style.boxShadow = '0 0 15px rgba(252, 129, 129, 0.3)';
                    this.showValidationTooltip(e.target, 'Invalid JSON format', 'error');
                }
            } else {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = '';
                this.hideValidationTooltip(e.target);
            }
        });
    }

    static showValidationTooltip(element, message, type = 'error') {
        this.hideValidationTooltip(element);
        
        const tooltip = document.createElement('div');
        tooltip.className = 'validation-tooltip';
        tooltip.textContent = message;
        tooltip.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            background: ${type === 'success' ? '#48bb78' : '#fc8181'};
            color: white;
            padding: 6px 10px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 500;
            z-index: 1000;
            margin-top: 4px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            animation: tooltipSlideIn 0.3s ease-out;
        `;
        
        if (!document.querySelector('#tooltipStyle')) {
            const style = document.createElement('style');
            style.id = 'tooltipStyle';
            style.textContent = `
                @keyframes tooltipSlideIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `;
            document.head.appendChild(style);
        }
        
        element.parentNode.style.position = 'relative';
        element.parentNode.appendChild(tooltip);
        
        if (type === 'success') {
            setTimeout(() => this.hideValidationTooltip(element), 2000);
        }
    }

    static hideValidationTooltip(element) {
        const tooltip = element.parentNode.querySelector('.validation-tooltip');
        if (tooltip) {
            tooltip.style.opacity = '0';
            setTimeout(() => tooltip.remove(), 300);
        }
    }

    static setupTooltips() {
        // Enhanced tooltips with better styling
        const tooltips = {
            'templateType': '🔧 Choose between Terraform (.tf) or Azure Resource Manager (.json) templates',
            'resourceType': '🏗️ Select the type of Azure resource you want to create',
            'environment': '🌍 Environment affects resource sizing and configuration',
            'vmSize': '💻 Virtual machine size affects performance and cost',
            'aiApiKey': '🤖 OpenAI API key for AI-enhanced generation (optional)',
            'aiDescription': '📝 Describe your infrastructure needs in detail for AI generation'
        };

        Object.entries(tooltips).forEach(([id, text]) => {
            const element = document.getElementById(id);
            if (element) {
                element.title = text;
                element.addEventListener('mouseenter', (e) => {
                    this.showEnhancedTooltip(e.target, text);
                });
                element.addEventListener('mouseleave', (e) => {
                    this.hideEnhancedTooltip(e.target);
                });
            }
        });
    }

    static showEnhancedTooltip(element, text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'enhanced-tooltip';
        tooltip.innerHTML = text;
        tooltip.style.cssText = `
            position: absolute;
            bottom: 100%;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(45, 55, 72, 0.95);
            backdrop-filter: blur(10px);
            color: white;
            padding: 10px 14px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 500;
            z-index: 1001;
            margin-bottom: 6px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
            animation: tooltipFadeIn 0.3s ease-out;
            max-width: 220px;
            text-align: center;
            word-wrap: break-word;
        `;
        
        if (!document.querySelector('#enhancedTooltipStyle')) {
            const style = document.createElement('style');
            style.id = 'enhancedTooltipStyle';
            style.textContent = `
                @keyframes tooltipFadeIn {
                    from { opacity: 0; transform: translateX(-50%) translateY(8px); }
                    to { opacity: 1; transform: translateX(-50%) translateY(0); }
                }
            `;
            document.head.appendChild(style);
        }
        
        element.style.position = 'relative';
        element.appendChild(tooltip);
    }

    static hideEnhancedTooltip(element) {
        const tooltip = element.querySelector('.enhanced-tooltip');
        if (tooltip) {
            tooltip.style.opacity = '0';
            setTimeout(() => tooltip.remove(), 300);
        }
    }

    static setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter to generate
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                const generateBtn = document.getElementById('generateBtn');
                if (!generateBtn.disabled) {
                    generateBtn.click();
                }
            }
            
            // Ctrl/Cmd + C to copy (when focused on code area)
            if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
                const codeOutput = document.getElementById('codeOutput');
                if (document.activeElement === codeOutput || codeOutput.contains(document.activeElement)) {
                    e.preventDefault();
                    document.getElementById('copyBtn').click();
                }
            }

            // Escape to close advanced options
            if (e.key === 'Escape') {
                const advancedOptions = document.getElementById('advancedOptions');
                if (advancedOptions.classList.contains('expanded')) {
                    document.getElementById('toggleAdvanced').click();
                }
            }
        });
    }

    static setupParallaxEffects() {
        // Subtle parallax effect for background elements (reduced for performance)
        let ticking = false;
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const scrolled = window.pageYOffset;
                    const rate = scrolled * -0.3;
                    document.body.style.backgroundPosition = `center ${rate}px`;
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    static setupThemeTransitions() {
        // Smooth transitions for theme changes
        document.documentElement.style.transition = 'all 0.3s ease';
    }

    static setupResponsiveHandling() {
        // Handle window resize for better responsive behavior
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                // Trigger reflow for better responsive handling
                const panels = document.querySelectorAll('.config-panel, .output-panel');
                panels.forEach(panel => {
                    panel.style.maxHeight = window.innerHeight < 800 ? `calc(100vh - 120px)` : 'none';
                });
            }, 250);
        });
    }
}

// Application initialization with enhanced startup
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the main application
    window.app = new InfrastructureCodeGenerator();
    
    // Initialize UI enhancements
    UIEnhancements.init();
    
    // Enhanced welcome message with animations (more compact)
    setTimeout(() => {
        const codeOutput = document.getElementById('codeOutput');
        codeOutput.innerHTML = `<div style="text-align: center; color: #a0aec0; padding: 40px 20px; animation: welcomeGlow 2s ease-in-out infinite alternate;">
    <div style="animation: float 3s ease-in-out infinite;">
        <i class="fas fa-cloud" style="font-size: 3rem; margin-bottom: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;"></i>
    </div>
                    <h3 style="margin-bottom: 12px; color: #4a5568; font-size: 1.5rem; font-weight: 700;">🧞‍♂️ Welcome to InfraGenie</h3>
    <p style="margin-bottom: 20px; font-size: 1rem; line-height: 1.5;">✨ Your magical infrastructure code generator is ready! Configure your requirements and watch InfraGenie create perfect templates instantly.</p>
    <div style="font-size: 0.9rem; color: #718096; line-height: 1.6;">
        <p style="margin-bottom: 6px;"><i class="fas fa-lightbulb" style="color: #f6e05e; margin-right: 6px;"></i> <strong>Pro tip:</strong> Use Ctrl+Enter to generate quickly</p>
        <p style="margin-bottom: 6px;"><i class="fas fa-magic" style="color: #667eea; margin-right: 6px;"></i> <strong>InfraGenie Magic:</strong> Advanced templates with smart configuration options</p>
        <p><i class="fas fa-magic" style="color: #764ba2; margin-right: 6px;"></i> <strong>Ready to go:</strong> No installations required - everything runs in your browser!</p>
    </div>
</div>`;

        if (!document.querySelector('#welcomeStyle')) {
            const style = document.createElement('style');
            style.id = 'welcomeStyle';
            style.textContent = `
                @keyframes welcomeGlow {
                    from { filter: brightness(1); }
                    to { filter: brightness(1.05); }
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-8px); }
                }
            `;
            document.head.appendChild(style);
        }
    }, 100);

    // Add startup animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.8s ease-out';
        document.body.style.opacity = '1';
    }, 100);
}); 