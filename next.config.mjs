/** @type {import('next').NextConfig} */
const nextConfig={
  poweredByHeader:false,
  async headers(){
    const common=[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}
    ];
    return [
      {source:'/:path*',headers:common},
      // The recorder needs a user-granted microphone permission on its own page only.
      {source:'/studio/ai-voice',headers:[{key:'Permissions-Policy',value:'camera=(), microphone=(self), geolocation=()'}]},
      // Keep embedded reference editors and PDF library assets out of search.
      {source:'/studio-zip-maker.html',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/studio-passport-social-reference.html',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/career-pdf/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'},{key:'Cache-Control',value:'public, max-age=3600, stale-while-revalidate=86400'}]},
      // Permit only the self-hosted, sandboxed reference Studio to appear in its parent workspace.
      {source:'/studio-zip-maker.html',headers:[
        {key:'X-Frame-Options',value:'SAMEORIGIN'},
        {key:'Content-Security-Policy',value:"frame-ancestors 'self'"}
      ]},
      {source:'/studio-passport-social-reference.html',headers:[
        {key:'X-Frame-Options',value:'SAMEORIGIN'},
        {key:'Content-Security-Policy',value:"frame-ancestors 'self'"}
      ]},
      {source:'/api/:path*',headers:[{key:'Cache-Control',value:'no-store'},{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/dashboard/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/admin/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/subscribe/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/auth/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/login',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/signup',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/reset-password',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/pro/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]},
      {source:'/studio/passport-social/pro',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]}
    ];
  }
};
export default nextConfig;
