# 🧞‍♂️ InfraGenie - Infrastructure Code Generator

✨ **Your magical infrastructure code generator!** Create professional Terraform and Azure Resource Manager templates effortlessly. InfraGenie runs entirely in your browser - no installations required, just pure infrastructure magic! 🧞‍♂️

## ✨ InfraGenie Features

- **🏗️ Smart Template Generation**: Create Terraform (.tf) and Azure Resource Manager (.json) templates instantly
- **🎯 Advanced Resource Types**: Resource Groups, VNets, Subnets, NSGs, Storage Accounts, and Virtual Machines
- **⚙️ Intelligent Options**: Environment-specific configurations with advanced settings for each resource type
- **🎨 Beautiful Interface**: Modern, responsive UI with syntax highlighting and visual feedback
- **🌐 Zero Installation**: Pure browser-based magic - no downloads, no setup, just results
- **📋 Easy Export**: One-click copy to clipboard or download your generated infrastructure code
- **🔧 Enterprise Ready**: Built for professional use with best practices and naming conventions

## 📋 Supported Resources

### Terraform Templates
- **Virtual Machines**: Linux VMs with networking, security groups, and public IPs
- **Virtual Networks**: Multi-tier network architecture with subnets and NSGs
- **Storage Accounts**: Blob storage with containers and file shares
- **Web Applications**: App Service with Linux support and Application Insights
- **SQL Databases**: Azure SQL with security configurations
- **AKS Clusters**: Kubernetes clusters with Container Registry
- **Load Balancers**: Standard load balancers with health probes

### Azure Resource Manager Templates
- **Virtual Machines**: Complete VM deployments with networking
- **Web Applications**: App Service deployments
- **Storage**: Storage account configurations
- **Networks**: Virtual network setups
- **Custom Resources**: AI-powered template generation

## 🛠️ Setup Instructions

### Option 1: Local Setup (Recommended)
1. Download all files to a folder on your computer
2. Open `index.html` in any modern web browser
3. Start generating infrastructure code immediately!

### Option 2: Web Server Setup
1. Place files in your web server directory
2. Access through your web server URL
3. Ensure CORS is configured if using AI features

## 📖 Usage Guide

### Basic Usage
1. **Select Template Type**: Choose between Terraform or Azure Resource Manager
2. **Choose Resource Type**: Pick from predefined resource types or select "Custom"
3. **Configure Settings**: 
   - Environment (dev/staging/prod)
   - Resource name
   - Azure region
   - Advanced options (optional)
4. **Generate**: Click "Generate Infrastructure Code" or press Ctrl+Enter
5. **Export**: Copy to clipboard or download the generated file

### AI-Enhanced Generation
For custom infrastructure requirements:
1. Select "Custom Infrastructure" as resource type
2. Enter your OpenAI API key (optional but recommended)
3. Describe your infrastructure needs in detail
4. Generate to get AI-powered custom templates

### Advanced Features
- **Tags**: Add custom tags in JSON format
- **Backup**: Enable backup configurations for applicable resources
- **Monitoring**: Include monitoring and logging resources
- **VM Sizing**: Choose appropriate VM sizes based on environment

## 🔧 Configuration Options

### Environment Settings
- **Development**: Basic configurations, smaller SKUs
- **Staging**: Mid-tier configurations for testing
- **Production**: High-availability, premium SKUs

### Resource Naming
The tool follows Azure naming conventions:
- Resource Groups: `rg-{name}-{environment}`
- Virtual Machines: `vm-{name}-{environment}`
- Storage Accounts: `st{name}{environment}` (alphanumeric only)
- Networks: `vnet-{name}-{environment}`

## 🤖 AI Integration

### OpenAI API Setup
1. Get an API key from [OpenAI Platform](https://platform.openai.com/)
2. Enter the key in the "OpenAI API Key" field
3. Describe your infrastructure requirements
4. The tool will generate custom templates based on your description

### AI Prompts Examples
- "I need a web application with a database, load balancer, and auto-scaling"
- "Create a development environment with multiple microservices"
- "Set up a data pipeline with storage and compute resources"

## 🎨 Customization

### Modifying Templates
Edit `templates.js` to customize or add new resource templates:
```javascript
static getCustomTemplate(config) {
    return `// Your custom template here`;
}
```

### Styling
Modify `style.css` to change the appearance:
- Color schemes
- Layout adjustments
- Component styling

### Adding Resources
Extend the templates class in `templates.js`:
1. Add new resource type to the dropdown in `index.html`
2. Implement the template generation method
3. Update the template selection logic

## 🔒 Security Considerations

- **API Keys**: Store API keys securely, never commit them to version control
- **Local Storage**: API keys are not stored persistently in the browser
- **Network**: All AI API calls are made directly from your browser
- **Templates**: Generated templates may need security review before deployment

## 🛠️ Troubleshooting

### Common Issues

**Generate button is disabled**
- Ensure resource name is at least 2 characters
- Check that all required fields are filled

**AI generation fails**
- Verify OpenAI API key is correct
- Check internet connection
- Ensure API quota is available
- Tool will fallback to template generation

**Code doesn't display**
- Check browser console for JavaScript errors
- Ensure all files are in the same directory
- Try refreshing the page

**Download doesn't work**
- Ensure pop-ups are not blocked
- Check browser download permissions
- Try copy to clipboard instead

## 💡 Tips and Best Practices

### Resource Naming
- Use consistent naming conventions
- Include environment in names
- Keep names short but descriptive
- Avoid special characters except hyphens and underscores

### Template Generation
- Start with built-in templates and customize as needed
- Use AI generation for complex or unique requirements
- Review generated code before deployment
- Test in development environment first

### Environment Management
- Use different configurations for dev/staging/prod
- Apply appropriate tags for cost tracking
- Consider backup and monitoring for production
- Scale resources based on environment needs

## 🔄 Updates and Maintenance

### Keeping Templates Current
- Review Azure documentation for new features
- Update Terraform provider versions
- Add new resource types as needed
- Test templates with latest Azure APIs

### Browser Compatibility
- Requires modern browser with ES6+ support
- Chrome, Firefox, Safari, Edge (latest versions)
- JavaScript must be enabled
- Local storage access recommended

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the browser console for errors
3. Ensure all files are properly placed
4. Verify internet connection for AI features

## 🎯 Roadmap

Future enhancements planned:
- Additional cloud providers (AWS, GCP)
- More resource types and templates
- Template validation and testing
- Infrastructure visualization
- Team collaboration features
- Template sharing and import/export

---

**Built for developers who need infrastructure code generation without installation hassles!** 