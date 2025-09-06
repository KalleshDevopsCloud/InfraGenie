class InfrastructureTemplates {

    static getTerraformTemplate(resourceType, config) {
        switch(resourceType) {
            case 'resource_group':
                return this.getTerraformResourceGroup(config);
            case 'vnet':
                return this.getTerraformVNet(config);
            case 'subnet':
                return this.getTerraformSubnet(config);
            case 'nsg':
                return this.getTerraformNSG(config);
            case 'storage':
                return this.getTerraformStorageAdvanced(config);
            case 'vm':
                return this.getTerraformVMAdvanced(config);
            case 'network':
                return this.getTerraformNetwork(config);
            case 'custom':
                return this.getTerraformCustom(config);
            default:
                return this.getTerraformResourceGroup(config);
        }
    }

    static getTerraformResourceGroup(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Simple Terraform configuration for Resource Group
terraform {
  required_version = ">= 1.0"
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

  ${tagsString}
}`;

        if (config.environment === 'prod') {
            template += `

# Production lock to prevent deletion
resource "azurerm_management_lock" "resource_group_lock" {
  name       = "rg-lock"
  scope      = azurerm_resource_group.main.id
  lock_level = "CanNotDelete"
  notes      = "Prevent accidental deletion"
}`;
        }

        template += `

# Minimal Output - Resource ID only
output "resource_group_id" {
  description = "ID of the resource group"
  value       = azurerm_resource_group.main.id
}`;

        return template;
    }

    static getTerraformVNet(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for Virtual Network with advanced options
terraform {
  required_version = ">= 1.0"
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

  ${tagsString}
}

# Virtual Network with advanced configuration
resource "azurerm_virtual_network" "main" {
  name                = "vnet-${config.resourceName}-${config.environment}"
  address_space       = ["${config.addressSpace || '10.0.0.0/16'}"]
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  
  dns_servers = ${config.environment === 'prod' ? '["168.63.129.16", "8.8.8.8"]' : '[]'}`;

        if (config.environment === 'prod') {
            template += `
  
  ddos_protection_plan {
    id     = azurerm_network_ddos_protection_plan.main.id
    enable = true
  }`;
        }

        template += `

  ${tagsString}
}`;

        if (config.environment === 'prod') {
            template += `

# DDoS Protection Plan for production environments
resource "azurerm_network_ddos_protection_plan" "main" {
  name                = "ddos-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  ${tagsString}
}`;
        }

        if (config.enableMonitoring) {
            template += `

resource "azurerm_network_watcher" "main" {
  name                = "nw-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  ${tagsString}
}`;
        }

        template += `

# Minimal Output - Resource ID only
output "vnet_id" {
  description = "ID of the virtual network"
  value       = azurerm_virtual_network.main.id
}`;

        return template;
    }

    static getTerraformSubnet(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for Subnet with advanced options
terraform {
  required_version = ">= 1.0"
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

  ${tagsString}
}

# Virtual Network
resource "azurerm_virtual_network" "main" {
  name                = "vnet-${config.resourceName}-${config.environment}"
  address_space       = ["${config.addressSpace || '10.0.0.0/16'}"]
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  ${tagsString}
}

# Web tier subnet
resource "azurerm_subnet" "web" {
  name                 = "subnet-web-${config.environment}"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.0.1.0/24"]
  
  service_endpoints = [
    "Microsoft.Storage",
    "Microsoft.Sql",
    "Microsoft.KeyVault"
  ]

  delegation {
    name = "webapp-delegation"
    service_delegation {
      name    = "Microsoft.Web/serverFarms"
      actions = ["Microsoft.Network/virtualNetworks/subnets/action"]
    }
  }
}

# Application tier subnet
resource "azurerm_subnet" "app" {
  name                 = "subnet-app-${config.environment}"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.0.2.0/24"]

  service_endpoints = [
    "Microsoft.Storage",
    "Microsoft.Sql"
  ]
}

# Data tier subnet
resource "azurerm_subnet" "data" {
  name                 = "subnet-data-${config.environment}"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.0.3.0/24"]

  service_endpoints = [
    "Microsoft.Storage",
    "Microsoft.Sql"
  ]

  # Delegate to SQL managed instance if needed
  delegation {
    name = "sql-delegation"
    service_delegation {
      name = "Microsoft.Sql/managedInstances"
      actions = [
        "Microsoft.Network/virtualNetworks/subnets/join/action",
        "Microsoft.Network/virtualNetworks/subnets/prepareNetworkPolicies/action",
        "Microsoft.Network/virtualNetworks/subnets/unprepareNetworkPolicies/action"
      ]
    }
  }
}

# Management subnet
resource "azurerm_subnet" "management" {
  name                 = "subnet-mgmt-${config.environment}"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.0.4.0/24"]

  service_endpoints = [
    "Microsoft.Storage"
  ]
}`;

        if (config.enableMonitoring) {
            template += `

# Azure Bastion subnet
resource "azurerm_subnet" "bastion" {
  name                 = "AzureBastionSubnet"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.0.5.0/24"]
}`;
        }

        template += `

# Route Table
resource "azurerm_route_table" "main" {
  name                = "rt-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  route {
    name           = "default"
    address_prefix = "0.0.0.0/0"
    next_hop_type  = "Internet"
  }

  ${tagsString}
}

# Associate route table to web subnet
resource "azurerm_subnet_route_table_association" "web" {
  subnet_id      = azurerm_subnet.web.id
  route_table_id = azurerm_route_table.main.id
}

# Associate route table to app subnet
resource "azurerm_subnet_route_table_association" "app" {
  subnet_id      = azurerm_subnet.app.id
  route_table_id = azurerm_route_table.main.id
}

# Minimal Outputs - Resource IDs only
output "subnet_web_id" {
  description = "ID of the web subnet"
  value       = azurerm_subnet.web.id
}

output "subnet_app_id" {
  description = "ID of the app subnet"
  value       = azurerm_subnet.app.id
}

output "subnet_data_id" {
  description = "ID of the data subnet"
  value       = azurerm_subnet.data.id
}

output "subnet_management_id" {
  description = "ID of the management subnet"
  value       = azurerm_subnet.management.id
}`;

        return template;
    }

    static getTerraformNSG(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for Network Security Group with advanced rules
terraform {
  required_version = ">= 1.0"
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

  ${tagsString}
}

# Virtual Network
resource "azurerm_virtual_network" "main" {
  name                = "vnet-${config.resourceName}-${config.environment}"
  address_space       = ["${config.addressSpace || '10.0.0.0/16'}"]
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  ${tagsString}
}

# Subnet
resource "azurerm_subnet" "main" {
  name                 = "subnet-${config.environment}"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.0.1.0/24"]
}

# Network Security Group for Web Tier
resource "azurerm_network_security_group" "web" {
  name                = "nsg-web-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  # HTTP access
  security_rule {
    name                       = "HTTP"
    priority                   = 1001
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }

  # HTTPS access
  security_rule {
    name                       = "HTTPS"
    priority                   = 1002
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "443"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }

  # SSH access
  security_rule {
    name                       = "SSH"
    priority                   = 1003
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = "10.0.0.0/16"
    destination_address_prefix = "*"
  }

  # Custom ports
  security_rule {
    name                       = "Custom8080"
    priority                   = 1004
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "8080"
    source_address_prefix      = "VirtualNetwork"
    destination_address_prefix = "*"
  }

  ${tagsString}
}

# NSG for App Tier
resource "azurerm_network_security_group" "app" {
  name                = "nsg-app-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  # App tier access from web tier
  security_rule {
    name                       = "AppTierAccess"
    priority                   = 1001
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "8080"
    source_address_prefix      = "10.0.1.0/24"
    destination_address_prefix = "*"
  }

  # Database access ports
  security_rule {
    name                       = "DatabaseAccess"
    priority                   = 1002
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "3306"
    source_address_prefix      = "10.0.3.0/24"
    destination_address_prefix = "*"
  }

  # Management access
  security_rule {
    name                       = "Management"
    priority                   = 1003
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = "10.0.4.0/24"
    destination_address_prefix = "*"
  }

  ${tagsString}
}

# NSG for Data Tier
resource "azurerm_network_security_group" "data" {
  name                = "nsg-data-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  # Database access from app tier
  security_rule {
    name                       = "DatabaseFromApp"
    priority                   = 1001
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "3306"
    source_address_prefix      = "10.0.2.0/24"
    destination_address_prefix = "*"
  }

  # PostgreSQL access
  security_rule {
    name                       = "PostgreSQL"
    priority                   = 1002
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "5432"
    source_address_prefix      = "10.0.2.0/24"
    destination_address_prefix = "*"
  }

  # Management access
  security_rule {
    name                       = "DataManagement"
    priority                   = 1003
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = "10.0.4.0/24"
    destination_address_prefix = "*"
  }

  ${tagsString}
}

# NSG for Management Tier
resource "azurerm_network_security_group" "management" {
  name                = "nsg-mgmt-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  # SSH access from specific IP ranges
  security_rule {
    name                       = "SSHAccess"
    priority                   = 1001
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefixes    = [
      "203.0.113.0/24",
      "198.51.100.0/24"
    ]
    destination_address_prefix = "*"
  }

  # RDP access (Windows management)
  security_rule {
    name                       = "RDPAccess"
    priority                   = 1002
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "3389"
    source_address_prefixes    = [
      "203.0.113.0/24",
      "198.51.100.0/24"
    ]
    destination_address_prefix = "*"
  }

  ${tagsString}
}

# Associate NSG with subnet
resource "azurerm_subnet_network_security_group_association" "main" {
  subnet_id                 = azurerm_subnet.main.id
  network_security_group_id = azurerm_network_security_group.web.id
}`;

        if (config.enableMonitoring) {
            template += `

# Storage account for NSG flow logs
resource "azurerm_storage_account" "flow_logs" {
  name                     = "stflowlogs${config.resourceName.replace(/[^a-zA-Z0-9]/g, '')}${config.environment}"
  resource_group_name      = azurerm_resource_group.main.name
  location                 = azurerm_resource_group.main.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  account_kind             = "StorageV2"

  ${tagsString}
}

# Log Analytics workspace
resource "azurerm_log_analytics_workspace" "main" {
  name                = "log-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "PerGB2018"
  retention_in_days   = 30

  ${tagsString}
}

# Network Watcher Flow Log
resource "azurerm_network_watcher_flow_log" "main" {
  network_watcher_name = "NetworkWatcher_${azurerm_resource_group.main.location}"
  resource_group_name  = "NetworkWatcherRG"
  
  network_security_group_id = azurerm_network_security_group.web.id
  storage_account_id         = azurerm_storage_account.flow_logs.id
  enabled                    = true

  retention_policy {
    enabled = true
    days    = 7
  }

  traffic_analytics {
    enabled               = true
    workspace_id          = azurerm_log_analytics_workspace.main.workspace_id
    workspace_region      = azurerm_log_analytics_workspace.main.location
    workspace_resource_id = azurerm_log_analytics_workspace.main.id
    interval_in_minutes   = 10
  }
}`;
        }

        template += `

# Minimal Outputs - Resource IDs only
output "nsg_web_id" {
  description = "ID of the web NSG"
  value       = azurerm_network_security_group.web.id
}

output "nsg_app_id" {
  description = "ID of the app NSG"
  value       = azurerm_network_security_group.app.id
}

output "nsg_data_id" {
  description = "ID of the data NSG"
  value       = azurerm_network_security_group.data.id
}

output "nsg_management_id" {
  description = "ID of the management NSG"
  value       = azurerm_network_security_group.management.id
}`;

        return template;
    }

    static getTerraformStorageAdvanced(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for Storage Account with advanced blob container options
terraform {
  required_version = ">= 1.0"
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

  ${tagsString}
}

# Storage Account with advanced configuration
resource "azurerm_storage_account" "main" {
  name                             = "st${config.resourceName.replace(/[^a-zA-Z0-9]/g, '')}${config.environment}"
  resource_group_name              = azurerm_resource_group.main.name
  location                         = azurerm_resource_group.main.location
  account_tier                     = "Standard"
  account_replication_type         = "${config.environment === 'prod' ? 'GRS' : 'LRS'}"
  account_kind                     = "StorageV2"
  access_tier                      = "${config.accessTier || 'Hot'}"
  
  # Security features
  enable_https_traffic_only        = true
  min_tls_version                  = "TLS1_2"
  allow_nested_items_to_be_public  = false
  ${config.environment === 'prod' ? 'advanced_threat_protection_enabled = true' : ''}

  # Network access control
  network_rules {
    default_action             = "${config.environment === 'prod' ? 'Deny' : 'Allow'}"
    ip_rules                   = ["203.0.113.0/24"]
    virtual_network_subnet_ids = []
    bypass                     = ["AzureServices"]
  }

  # Blob properties
  blob_properties {
    versioning_enabled       = true
    change_feed_enabled      = true
    change_feed_retention_in_days = 7
    default_service_version  = "2020-06-12"
    last_access_time_enabled = true

    # Container delete retention policy
    container_delete_retention_policy {
      days = ${config.environment === 'prod' ? '30' : '7'}
    }

    # Blob delete retention policy
    delete_retention_policy {
      days = ${config.environment === 'prod' ? '30' : '7'}
    }

    # Restore policy for point-in-time recovery
    restore_policy {
      days = 6
    }
  }

  # Queue properties
  queue_properties {
    logging {
      delete                = true
      read                  = true
      write                 = true
      version               = "1.0"
      retention_policy_days = 10
    }

    minute_metrics {
      enabled               = true
      version               = "1.0"
      include_apis          = true
      retention_policy_days = 10
    }

    hour_metrics {
      enabled               = true
      version               = "1.0"
      include_apis          = true
      retention_policy_days = 10
    }
  }

  # Table properties
  table_properties {
    logging {
      delete                = true
      read                  = true
      write                 = true
      version               = "1.0"
      retention_policy_days = 10
    }

    minute_metrics {
      enabled               = true
      version               = "1.0"
      include_apis          = true
      retention_policy_days = 10
    }

    hour_metrics {
      enabled               = true
      version               = "1.0"
      include_apis          = true
      retention_policy_days = 10
    }
  }

  # Share properties (File shares)
  share_properties {
    retention_policy {
      days = 7
    }
  }

  ${tagsString}
}

# Primary blob container
resource "azurerm_storage_container" "main" {
  name                  = "primary-container"
  storage_account_name  = azurerm_storage_account.main.name
  container_access_type = "private"
}

# Backup blob container
resource "azurerm_storage_container" "backup" {
  name                  = "backup-container"
  storage_account_name  = azurerm_storage_account.main.name
  container_access_type = "private"
}

# Archive blob container
resource "azurerm_storage_container" "archive" {
  name                  = "archive-container"
  storage_account_name  = azurerm_storage_account.main.name
  container_access_type = "private"
}

# File share for shared storage
resource "azurerm_storage_share" "main" {
  name                 = "shared-files"
  storage_account_name = azurerm_storage_account.main.name
  quota                = ${config.environment === 'prod' ? '1024' : '100'}  # GB
}

# Queue for async processing
resource "azurerm_storage_queue" "main" {
  name                 = "processing-queue"
  storage_account_name = azurerm_storage_account.main.name
}

# Table for structured data
resource "azurerm_storage_table" "main" {
  name                 = "applicationdata"
  storage_account_name = azurerm_storage_account.main.name
}

# Lifecycle management policy
resource "azurerm_storage_management_policy" "main" {
  storage_account_id = azurerm_storage_account.main.id

  rule {
    name    = "default"
    enabled = true
    filters {
      prefix_match = ["primary-container/"]
      blob_types   = ["blockBlob"]
    }
    actions {
      base_blob {
        tier_to_cool_after_days_since_modification_greater_than    = 30
        tier_to_archive_after_days_since_modification_greater_than = 90
        delete_after_days_since_modification_greater_than          = ${config.environment === 'prod' ? '2555' : '365'}  # 7 years for prod, 1 year for others
      }
      snapshot {
        delete_after_days_since_creation_greater_than = 30
      }
      version {
        delete_after_days_since_creation_greater_than = 30
      }
    }
  }
}

# Private endpoint for secure access (production only)`;

        if (config.environment === 'prod') {
            template += `
resource "azurerm_private_endpoint" "storage" {
  name                = "pe-storage-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  subnet_id           = azurerm_subnet.private.id

  private_service_connection {
    name                           = "storage-privateserviceconnection"
    private_connection_resource_id = azurerm_storage_account.main.id
    subresource_names              = ["blob"]
    is_manual_connection           = false
  }

  ${tagsString}
}`;
        }

        if (config.enableBackup) {
            template += `

# Recovery Services Vault for backup
resource "azurerm_recovery_services_vault" "backup" {
  name                     = "stbkp${config.resourceName.replace(/[^a-zA-Z0-9]/g, '')}${config.environment}"
  location                 = azurerm_resource_group.main.location
  resource_group_name      = azurerm_resource_group.main.name
  sku                      = "Standard"
  soft_delete_enabled      = true
  storage_mode_type        = "GeoRedundant"

  ${tagsString}
}`;
        }

        if (config.enableMonitoring) {
            template += `

# Storage account for monitoring and diagnostics
resource "azurerm_storage_account" "monitoring" {
  name                     = "stmon${config.resourceName.replace(/[^a-zA-Z0-9]/g, '')}${config.environment}"
  resource_group_name      = azurerm_resource_group.main.name
  location                 = azurerm_resource_group.main.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  account_kind             = "StorageV2"

  ${tagsString}
}

# Log Analytics workspace
resource "azurerm_log_analytics_workspace" "main" {
  name                = "log-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "PerGB2018"
  retention_in_days   = ${config.environment === 'prod' ? '90' : '30'}

  ${tagsString}
}

# Monitor diagnostic settings
resource "azurerm_monitor_diagnostic_setting" "storage" {
  name               = "storage-diagnostics"
  target_resource_id = "${azurerm_storage_account.main.id}/blobServices/default"
  log_analytics_workspace_id = azurerm_log_analytics_workspace.main.id
  storage_account_id = azurerm_storage_account.monitoring.id

  enabled_log {
    category = "StorageRead"
  }

  enabled_log {
    category = "StorageWrite"
  }

  enabled_log {
    category = "StorageDelete"
  }

  metric {
    category = "Transaction"
    enabled  = true
  }

  metric {
    category = "Capacity"
    enabled  = true
  }
}`;
        }

        if (config.environment === 'prod') {
            template += `

# Key Vault for storing access keys securely
resource "azurerm_key_vault" "storage" {
  name                       = "kv-${config.resourceName}-${config.environment}"
  location                   = azurerm_resource_group.main.location
  resource_group_name        = azurerm_resource_group.main.name
  tenant_id                  = data.azurerm_client_config.current.tenant_id
  sku_name                   = "standard"
  soft_delete_retention_days = 7

  access_policy {
    tenant_id = data.azurerm_client_config.current.tenant_id
    object_id = data.azurerm_client_config.current.object_id

    secret_permissions = [
      "Get", "List", "Set", "Delete", "Recover", "Backup", "Restore"
    ]
  }

  ${tagsString}
}

# Store storage account key in Key Vault
resource "azurerm_key_vault_secret" "storage_key" {
  name         = "storage-account-key"
  value        = azurerm_storage_account.main.primary_access_key
  key_vault_id = azurerm_key_vault.storage.id
}

data "azurerm_client_config" "current" {}`;
        }

        template += `

# Minimal Output - Resource ID only
output "storage_account_id" {
  description = "ID of the storage account"
  value       = azurerm_storage_account.main.id
}`;

        return template;
    }

    static getTerraformVMAdvanced(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for Virtual Machine with advanced options
terraform {
  required_version = ">= 1.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~>3.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~>3.1"
    }
  }
}

provider "azurerm" {
  features {}
}

# Generate random password for VM (if needed)
resource "random_password" "vm_password" {
  length  = 16
  special = true
}

# Resource Group
resource "azurerm_resource_group" "main" {
  name     = "rg-${config.resourceName}-${config.environment}"
  location = "${config.location}"

  ${tagsString}
}

# Virtual Network
resource "azurerm_virtual_network" "main" {
  name                = "vnet-${config.resourceName}-${config.environment}"
  address_space       = ["10.0.0.0/16"]
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  ${tagsString}
}

# Subnet for VM
resource "azurerm_subnet" "vm" {
  name                 = "subnet-vm-${config.environment}"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.0.1.0/24"]
}

# Public IP for VM
resource "azurerm_public_ip" "vm" {
  name                = "pip-vm-${config.resourceName}-${config.environment}"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  allocation_method   = "Static"
  sku                 = "Standard"

  ${tagsString}
}

# Network Security Group for VM
resource "azurerm_network_security_group" "vm" {
  name                = "nsg-vm-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  # SSH access
  security_rule {
    name                       = "SSH"
    priority                   = 1001
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }

  # HTTP access
  security_rule {
    name                       = "HTTP"
    priority                   = 1002
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }

  # HTTPS access
  security_rule {
    name                       = "HTTPS"
    priority                   = 1003
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "443"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }

  ${tagsString}
}

# Network Interface for VM
resource "azurerm_network_interface" "vm" {
  name                = "nic-vm-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  ip_configuration {
    name                          = "internal"
    subnet_id                     = azurerm_subnet.vm.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.vm.id
  }

  ${tagsString}
}

# Associate Security Group to Network Interface
resource "azurerm_network_interface_security_group_association" "vm" {
  network_interface_id      = azurerm_network_interface.vm.id
  network_security_group_id = azurerm_network_security_group.vm.id
}

# Storage account for VM diagnostics
resource "azurerm_storage_account" "vm_diagnostics" {
  name                     = "stdiag${config.resourceName.replace(/[^a-zA-Z0-9]/g, '')}${config.environment}"
  resource_group_name      = azurerm_resource_group.main.name
  location                 = azurerm_resource_group.main.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  account_kind             = "StorageV2"

  ${tagsString}
}

# Main Virtual Machine
resource "azurerm_linux_virtual_machine" "main" {
  name                = "vm-${config.resourceName}-${config.environment}"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  size                = "${config.vmSize || 'Standard_B2s'}"
  admin_username      = "azureuser"

  disable_password_authentication = true

  network_interface_ids = [
    azurerm_network_interface.vm.id,
  ]

  admin_ssh_key {
    username   = "azureuser"
    public_key = file("~/.ssh/id_rsa.pub")
  }

  os_disk {
    name                 = "osdisk-${config.resourceName}-${config.environment}"
    caching              = "ReadWrite"
    storage_account_type = "${config.environment === 'prod' ? 'Premium_LRS' : 'Standard_LRS'}"
    disk_size_gb         = ${config.environment === 'prod' ? '128' : '64'}
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "0001-com-ubuntu-server-focal"
    sku       = "20_04-lts-gen2"
    version   = "latest"
  }

  boot_diagnostics {
    storage_account_uri = azurerm_storage_account.vm_diagnostics.primary_blob_endpoint
  }

  identity {
    type = "SystemAssigned"
  }

  ${tagsString}
}

# Data disk for additional storage
resource "azurerm_managed_disk" "data" {
  name                 = "datadisk-${config.resourceName}-${config.environment}"
  location             = azurerm_resource_group.main.location
  resource_group_name  = azurerm_resource_group.main.name
  storage_account_type = "${config.environment === 'prod' ? 'Premium_LRS' : 'Standard_LRS'}"
  create_option        = "Empty"
  disk_size_gb         = ${config.environment === 'prod' ? '512' : '128'}

  ${tagsString}
}

# Attach data disk to VM
resource "azurerm_virtual_machine_data_disk_attachment" "data" {
  managed_disk_id    = azurerm_managed_disk.data.id
  virtual_machine_id = azurerm_linux_virtual_machine.main.id
  lun                = "10"
  caching            = "ReadWrite"
}`;

        if (config.enableBackup) {
            template += `

# Recovery Services Vault for VM backup
resource "azurerm_recovery_services_vault" "vm" {
  name                = "rsv-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "Standard"
  soft_delete_enabled = true

  ${tagsString}
}

# Backup policy
resource "azurerm_backup_policy_vm" "vm" {
  name                = "vm-backup-policy"
  resource_group_name = azurerm_resource_group.main.name
  recovery_vault_name = azurerm_recovery_services_vault.vm.name

  backup {
    frequency = "Daily"
    time      = "23:00"
  }

  retention_daily {
    count = ${config.environment === 'prod' ? '30' : '7'}
  }

  retention_weekly {
    count    = ${config.environment === 'prod' ? '12' : '4'}
    weekdays = ["Sunday"]
  }

  retention_monthly {
    count    = ${config.environment === 'prod' ? '12' : '3'}
    weekdays = ["Sunday"]
    weeks    = ["First"]
  }
}

# Protected VM
resource "azurerm_backup_protected_vm" "vm" {
  resource_group_name = azurerm_resource_group.main.name
  recovery_vault_name = azurerm_recovery_services_vault.vm.name
  source_vm_id        = azurerm_linux_virtual_machine.main.id
  backup_policy_id    = azurerm_backup_policy_vm.vm.id
}`;
        }

        if (config.enableMonitoring) {
            template += `

# Log Analytics Workspace for monitoring
resource "azurerm_log_analytics_workspace" "vm" {
  name                = "log-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "PerGB2018"
  retention_in_days   = ${config.environment === 'prod' ? '90' : '30'}

  ${tagsString}
}

# VM Insights monitoring
resource "azurerm_virtual_machine_extension" "monitoring" {
  name                 = "AzureMonitorLinuxAgent"
  virtual_machine_id   = azurerm_linux_virtual_machine.main.id
  publisher            = "Microsoft.Azure.Monitor"
  type                 = "AzureMonitorLinuxAgent"
  type_handler_version = "1.0"
  auto_upgrade_minor_version = true

  settings = jsonencode({
    workspaceId = azurerm_log_analytics_workspace.vm.workspace_id
  })

  protected_settings = jsonencode({
    workspaceKey = azurerm_log_analytics_workspace.vm.primary_shared_key
  })
}`;
        }

        template += `

# Minimal Output - Resource ID only
output "vm_id" {
  description = "ID of the virtual machine"
  value       = azurerm_linux_virtual_machine.main.id
}`;

        return template;
    }

    // Legacy method for backward compatibility
    static getTerraformVM(config) {
        return this.getTerraformVMAdvanced(config);
    }

    static getTerraformNetwork(config) {
        return this.getTerraformVNet(config);
    }

    static getTerraformStorage(config) {
        return this.getTerraformStorageAdvanced(config);
    }

    static getTerraformWebApp(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for Web App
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

  ${tagsString}
}

# App Service Plan
resource "azurerm_service_plan" "main" {
  name                = "asp-${config.resourceName}-${config.environment}"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  os_type             = "Linux"
  sku_name            = "${config.environment === 'prod' ? 'P1v2' : 'B1'}"

  ${tagsString}
}

# App Service
resource "azurerm_linux_web_app" "main" {
  name                = "app-${config.resourceName}-${config.environment}"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  service_plan_id     = azurerm_service_plan.main.id

  site_config {
    always_on = ${config.environment === 'prod' ? 'true' : 'false'}
    
    application_stack {
      node_version = "18-lts"
    }
  }

  app_settings = {
    "ENVIRONMENT" = "${config.environment}"
  }

  ${tagsString}
}`;

        if (config.enableMonitoring) {
            template += `

# Application Insights
resource "azurerm_application_insights" "main" {
  name                = "appi-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  application_type    = "web"

  ${tagsString}
}`;
        }

        return template;
    }

    static getTerraformDatabase(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for SQL Database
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

  ${tagsString}
}

# SQL Server
resource "azurerm_mssql_server" "main" {
  name                         = "sql-${config.resourceName}-${config.environment}"
  resource_group_name          = azurerm_resource_group.main.name
  location                     = azurerm_resource_group.main.location
  version                      = "12.0"
  administrator_login          = "sqladmin"
  administrator_login_password = "P@ssw0rd123!"

  ${tagsString}
}

# SQL Database
resource "azurerm_mssql_database" "main" {
  name           = "db-${config.resourceName}-${config.environment}"
  server_id      = azurerm_mssql_server.main.id
  collation      = "SQL_Latin1_General_CP1_CI_AS"
  license_type   = "LicenseIncluded"
  max_size_gb    = 4
  sku_name       = "${config.environment === 'prod' ? 'S2' : 'Basic'}"
  zone_redundant = false

  ${tagsString}
}`;

        if (config.enableBackup) {
            template += `

# Long-term backup retention
resource "azurerm_mssql_database_extended_auditing_policy" "main" {
  database_id                             = azurerm_mssql_database.main.id
  storage_endpoint                        = azurerm_storage_account.audit.primary_blob_endpoint
  storage_account_access_key              = azurerm_storage_account.audit.primary_access_key
  storage_account_access_key_is_secondary = false
  retention_in_days                       = 30
}`;
        }

        return template;
    }

    static getTerraformAKS(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for AKS Cluster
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

  ${tagsString}
}

# AKS Cluster
resource "azurerm_kubernetes_cluster" "main" {
  name                = "aks-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  dns_prefix          = "aks-${config.resourceName}-${config.environment}"

  default_node_pool {
    name       = "default"
    node_count = ${config.environment === 'prod' ? '3' : '1'}
    vm_size    = "${config.vmSize || 'Standard_D2s_v3'}"
  }

  identity {
    type = "SystemAssigned"
  }

  ${tagsString}
}

# Container Registry
resource "azurerm_container_registry" "main" {
  name                = "acr${config.resourceName.replace(/[^a-zA-Z0-9]/g, '')}${config.environment}"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  sku                 = "${config.environment === 'prod' ? 'Premium' : 'Basic'}"
  admin_enabled       = false

  ${tagsString}
}`;

        return template;
    }

    static getTerraformLoadBalancer(config) {
        const tags = this.parseTags(config.tags);
        const tagsString = this.formatTerraformTags(tags, config);
        
        let template = `# Terraform configuration for Load Balancer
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

  ${tagsString}
}

# Public IP
resource "azurerm_public_ip" "main" {
  name                = "pip-lb-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  allocation_method   = "Static"
  sku                 = "Standard"

  ${tagsString}
}

# Load Balancer
resource "azurerm_lb" "main" {
  name                = "lb-${config.resourceName}-${config.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "Standard"

  frontend_ip_configuration {
    name                 = "PublicIPAddress"
    public_ip_address_id = azurerm_public_ip.main.id
  }

  ${tagsString}
}`;

        return template;
    }

    static getTerraformCustom(config) {
        return `# Custom Terraform configuration for ${config.resourceName}
# Generated based on: ${config.aiDescription || 'Custom infrastructure requirements'}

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
    Purpose     = "Custom Infrastructure"
  }
}

# Custom resources will be generated based on AI description
# Placeholder for additional resources`;
    }

    // Azure Resource Manager Templates
    static getAzureTemplate(resourceType, config) {
        switch(resourceType) {
            case 'resource_group':
                return this.getAzureResourceGroup(config);
            case 'vnet':
                return this.getAzureVNet(config);
            case 'subnet':
                return this.getAzureSubnet(config);
            case 'nsg':
                return this.getAzureNSG(config);
            case 'storage':
                return this.getAzureStorageAdvanced(config);
            case 'vm':
                return this.getAzureVMAdvanced(config);
            case 'network':
                return this.getAzureNetwork(config);
            case 'custom':
                return this.getAzureCustom(config);
            default:
                return this.getAzureResourceGroup(config);
        }
    }

    static getAzureResourceGroup(config) {
        const tags = this.parseTags(config.tags);
        const tagsObject = this.formatAzureTags(tags, config);
        
        let resources = [];
        
        if (config.environment === 'prod') {
            resources.push({
                "type": "Microsoft.Authorization/locks",
                "apiVersion": "2020-05-01",
                "name": "resource-group-lock",
                "properties": {
                    "level": "CanNotDelete",
                    "notes": "Prevent accidental deletion of production resource group"
                }
            });
        }

        if (config.enableMonitoring) {
            resources.push({
                "type": "Microsoft.Authorization/policyAssignments",
                "apiVersion": "2021-06-01",
                "name": "monitoring-policy",
                "properties": {
                    "displayName": "Monitoring Policy Assignment",
                    "policyDefinitionId": "/providers/Microsoft.Authorization/policyDefinitions/0b15565f-aa9e-48ba-8619-45960f2c314d",
                    "parameters": {
                        "effect": {
                            "value": "AuditIfNotExists"
                        }
                    }
                }
            });
        }

        return JSON.stringify({
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "parameters": {
                "resourceName": {
                    "type": "string",
                    "defaultValue": config.resourceName
                },
                "environment": {
                    "type": "string",
                    "defaultValue": config.environment
                },
                "location": {
                    "type": "string",
                    "defaultValue": config.location
                }
            },
            "variables": {
                "resourcePrefix": "[concat(parameters('resourceName'), '-', parameters('environment'))]"
            },
            "resources": resources,
            "outputs": {
                "resourceGroupId": {
                    "type": "string",
                    "value": "[resourceGroup().id]"
                }
            }
        }, null, 2);
    }

    static getAzureVNet(config) {
        const tags = this.parseTags(config.tags);
        const tagsObject = this.formatAzureTags(tags, config);
        
        let resources = [
            {
                "type": "Microsoft.Network/virtualNetworks",
                "apiVersion": "2021-02-01",
                "name": "[concat('vnet-', variables('resourcePrefix'))]",
                "location": "[parameters('location')]",
                "tags": tagsObject,
                "properties": {
                    "addressSpace": {
                        "addressPrefixes": [
                            "[variables('vnetAddressSpace')]"
                        ]
                    },
                    "dhcpOptions": {
                        "dnsServers": config.environment === 'prod' ? ["168.63.129.16", "8.8.8.8"] : []
                    }
                }
            }
        ];

        if (config.environment === 'prod') {
            resources.push({
                "type": "Microsoft.Network/ddosProtectionPlans",
                "apiVersion": "2021-02-01",
                "name": "[concat('ddos-', variables('resourcePrefix'))]",
                "location": "[parameters('location')]",
                "tags": tagsObject
            });
        }

        if (config.enableMonitoring) {
            resources.push({
                "type": "Microsoft.Network/networkWatchers",
                "apiVersion": "2021-02-01",
                "name": "[concat('nw-', variables('resourcePrefix'))]",
                "location": "[parameters('location')]",
                "tags": tagsObject
            });
        }

        return JSON.stringify({
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "parameters": {
                "resourceName": {
                    "type": "string",
                    "defaultValue": config.resourceName
                },
                "environment": {
                    "type": "string",
                    "defaultValue": config.environment
                },
                "location": {
                    "type": "string",
                    "defaultValue": config.location
                },
                "addressSpace": {
                    "type": "string",
                    "defaultValue": config.addressSpace || "10.0.0.0/16"
                }
            },
            "variables": {
                "resourcePrefix": "[concat(parameters('resourceName'), '-', parameters('environment'))]",
                "vnetAddressSpace": "[parameters('addressSpace')]"
            },
            "resources": resources,
            "outputs": {
                "vnetId": {
                    "type": "string",
                    "value": "[resourceId('Microsoft.Network/virtualNetworks', concat('vnet-', variables('resourcePrefix')))]"
                }
            }
        }, null, 2);
    }

    // Additional Azure methods would continue here...
    static getAzureSubnet(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }

    static getAzureNSG(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }

    static getAzureStorageAdvanced(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }

    static getAzureVMAdvanced(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }

    static getAzureVM(config) {
        return this.getAzureVMAdvanced(config);
    }

    static getAzureWebApp(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }

    static getAzureNetwork(config) {
        return this.getAzureVNet(config);
    }

    static getAzureStorage(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }
    
    static getAzureDatabase(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }
    
    static getAzureAKS(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }
    
    static getAzureLoadBalancer(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }
    
    static getAzureCustom(config) {
        return `{
            "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
            "contentVersion": "1.0.0.0",
            "resources": []
        }`;
    }

    // Helper methods for template generation
    static parseTags(tagsString) {
        if (!tagsString) return {};
        try {
            return JSON.parse(tagsString);
        } catch (e) {
            return {};
        }
    }

    static formatTerraformTags(tags, config) {
        const defaultTags = {
            Environment: config.environment,
            Project: config.resourceName,
            ManagedBy: "Terraform"
        };
        
        const allTags = { ...defaultTags, ...tags };
        const tagLines = Object.entries(allTags).map(([key, value]) => `    ${key} = "${value}"`);
        
        return `tags = {
${tagLines.join('\n')}
  }`;
    }

    static formatAzureTags(tags, config) {
        const defaultTags = {
            Environment: config.environment,
            Project: config.resourceName,
            ManagedBy: "ARM Template"
        };
        
        return { ...defaultTags, ...tags };
    }
}

// End of InfrastructureTemplates class 