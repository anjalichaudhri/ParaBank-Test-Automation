pipeline {
    agent any
    
    tools {
        nodejs 'NodeJS' // Configure Node.js tool in Jenkins Global Tool Configuration
    }
    
    environment {
        NODE_ENV = 'production'
        CI = 'true'
    }
    
    // Pipeline can be triggered manually, via SCM polling, or webhooks
    // Configure triggers in Jenkins job configuration or uncomment below:
    // triggers {
    //     pollSCM('H/15 * * * *') // Poll SCM every 15 minutes
    // }
    
    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out source code...'
                checkout scm
            }
        }
        
        stage('Install Dependencies') {
            steps {
                echo 'Installing npm dependencies...'
                sh 'npm ci'
            }
        }
        
        stage('Install Playwright Browsers') {
            steps {
                echo 'Installing Playwright browsers...'
                sh 'npx playwright install --with-deps chromium'
            }
        }
        
        stage('Run Playwright Tests') {
            steps {
                echo 'Running Playwright tests...'
                sh 'npx playwright test tests/parabank.e2e.spec.ts --reporter=html,list'
            }
        }
        
        stage('Publish Test Results') {
            steps {
                echo 'Publishing test results...'
                publishHTML([
                    reportDir: 'playwright-report',
                    reportFiles: 'index.html',
                    reportName: 'Playwright Test Report',
                    keepAll: true
                ])
            }
        }
        
        stage('Archive Test Results') {
            steps {
                echo 'Archiving test results...'
                archiveArtifacts artifacts: 'playwright-report/**/*', fingerprint: true, allowEmptyArchive: true
                archiveArtifacts artifacts: 'test-results/**/*', fingerprint: true, allowEmptyArchive: true
            }
        }
    }
    
    post {
        always {
            echo 'Test execution completed. Cleaning up...'
            // Clean up any temporary files if needed
        }
        success {
            echo 'All tests passed successfully!'
        }
        failure {
            echo 'Tests failed. Check the test report for details.'
        }
        unstable {
            echo 'Tests are unstable. Review the test results.'
        }
    }
}
