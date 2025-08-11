import { useEffect } from "react";

interface MetaTagsProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: "website" | "article" | "product";
}

export default function MetaTags({
  title = "Bozorcha - O'zbek ishlab chiqaruvchilar uchun elektron bozor",
  description = "O'zbekiston bo'ylab mahalliy ishlab chiqaruvchilar, fermerlar va hunarmandlar uchun zamonaviy elektron tijorat platformasi. Sifatli mahsulotlar va xizmatlarni onlayn xarid qiling.",
  keywords = "o'zbek bozor, elektron tijorat, mahalliy ishlab chiqaruvchilar, fermerlar, hunarmandchilik, onlayn savdo, o'zbekiston",
  image = "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d",
  url,
  type = "website"
}: MetaTagsProps) {
  
  useEffect(() => {
    // Title
    document.title = title;
    
    // Meta description
    const metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement;
    if (metaDescription) {
      metaDescription.content = description;
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.head.appendChild(meta);
    }
    
    // Meta keywords
    const metaKeywords = document.querySelector('meta[name="keywords"]') as HTMLMetaElement;
    if (metaKeywords) {
      metaKeywords.content = keywords;
    } else {
      const meta = document.createElement('meta');
      meta.name = 'keywords';
      meta.content = keywords;
      document.head.appendChild(meta);
    }
    
    // Open Graph tags
    const ogTags = [
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image },
      { property: 'og:type', content: type },
      { property: 'og:site_name', content: 'Bozorcha' },
      { property: 'og:locale', content: 'uz_UZ' }
    ];
    
    if (url) {
      ogTags.push({ property: 'og:url', content: url });
    }
    
    ogTags.forEach(({ property, content }) => {
      let tag = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (tag) {
        tag.content = content;
      } else {
        tag = document.createElement('meta');
        tag.setAttribute('property', property);
        tag.content = content;
        document.head.appendChild(tag);
      }
    });
    
    // Twitter Card tags
    const twitterTags = [
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image }
    ];
    
    twitterTags.forEach(({ name, content }) => {
      let tag = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (tag) {
        tag.content = content;
      } else {
        tag = document.createElement('meta');
        tag.name = name;
        tag.content = content;
        document.head.appendChild(tag);
      }
    });
    
    // Structured data for Uzbekistan-specific content
    const structuredData = {
      "@context": "https://schema.org",
      "@type": type === "product" ? "Product" : "WebSite",
      "name": title,
      "description": description,
      "url": url || window.location.href,
      "image": image,
      "inLanguage": "uz",
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${window.location.origin}/products?search={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      }
    };
    
    let jsonLd = document.querySelector('#structured-data') as HTMLScriptElement;
    if (jsonLd) {
      jsonLd.textContent = JSON.stringify(structuredData);
    } else {
      jsonLd = document.createElement('script');
      jsonLd.id = 'structured-data';
      jsonLd.type = 'application/ld+json';
      jsonLd.textContent = JSON.stringify(structuredData);
      document.head.appendChild(jsonLd);
    }
    
  }, [title, description, keywords, image, url, type]);
  
  return null;
}