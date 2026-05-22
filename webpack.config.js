const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const JavaScriptObfuscator = require('webpack-obfuscator');

module.exports = (env, argv) => {
    // env can include custom flags like { obfuscate: true }
    const isProduction = argv.mode === 'production';
    // Enable obfuscation if either production mode OR explicit --env obfuscate is used
    const shouldObfuscate = isProduction || env.obfuscate;

    return {
        mode: isProduction ? 'production' : 'development',
        devtool: isProduction ? false : 'cheap-module-source-map',
        entry: {
            'background.js': './src/background.js',
            'content.js': './src/content.js'
        },
        output: {
            path: path.resolve(__dirname, 'dist'),
            filename: '[name].js',
            clean: true,
            chunkFilename: 'chunks/[name].[chunkhash].js',
        },
        optimization: {
            minimize: isProduction,
            minimizer: [
                new TerserPlugin({
                    terserOptions: {
                        mangle: isProduction,
                        compress: {
                            drop_console: isProduction,
                            drop_debugger: isProduction,
                            passes: isProduction ? 2 : 1,
                        },
                        output: { comments: false },
                    },
                }),
            ],
            splitChunks: {
                chunks: 'async',
                cacheGroups: { default: false, vendors: false },
            },
        },
        resolve: {
            extensions: ['.js'],
            alias: {
                '@': path.resolve(__dirname, 'src'),
                '@utils': path.resolve(__dirname, 'src/utils'),
                '@ui': path.resolve(__dirname, 'src/ui'),
            },
        },
        module: {
            rules: [
                {
                    test: /\.js$/,
                    exclude: /node_modules/,
                    use: {
                        loader: 'babel-loader',
                        options: {
                            presets: [['@babel/preset-env', { targets: 'chrome 88', modules: false }]],
                        },
                    },
                },
            ],
        },
        plugins: [
            new CopyWebpackPlugin({
                patterns: [{ from: 'src/', to: './' }],
            }),
            // Apply obfuscator only when shouldObfuscate is true
            ...(shouldObfuscate ? [
                new JavaScriptObfuscator({
                    compact: true,
                    controlFlowFlattening: false,
                    deadCodeInjection: false,
                    debugProtection: true,
                    debugProtectionInterval: false,
                    disableConsoleOutput: true,
                    identifierNamesGenerator: 'hexadecimal',
                    log: false,
                    numbersToExpressions: false,
                    renameGlobals: false,
                    rotateStringArray: true,
                    selfDefending: true,
                    shuffleStringArray: true,
                    splitStrings: false,
                    stringArray: true,
                    stringArrayEncoding: ['none'],
                    stringArrayThreshold: 0.75,
                    transformObjectKeys: false,
                    unicodeEscapeSequence: false,
                    exclude: ['node_modules/**', '**/*.html'],
                }, ['**/*.js'])
            ] : []),
        ],
        watchOptions: {
            ignored: /node_modules/,
            aggregateTimeout: 300,
        },
        stats: 'errors-warnings',
    };
};