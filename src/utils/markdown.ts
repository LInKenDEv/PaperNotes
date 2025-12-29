// Utility functions for markdown processing
export const processMarkdown = (text: string): string => {
  // Basic markdown processing for display
  // This is a simplified version - in a real app you might want to use a more robust library
  
  // Process headings
  text = text.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  text = text.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  text = text.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Process bold
  text = text.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');
  
  // Process italic
  text = text.replace(/\*(.*)\*/gim, '<em>$1</em>');
  
  // Process code blocks
  text = text.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  
  // Process inline code
  text = text.replace(/`(.*?)`/g, '<code>$1</code>');
  
  // Process lists
  text = text.replace(/^\* (.*$)/gim, '<li>$1</li>');
  
  // Wrap lists
  text = text.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
  
  // Process links
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  
  // Process line breaks
  text = text.replace(/\n/g, '<br>');
  
  return text;
};

// Extract note preview (first 100 characters or first line)
export const getNotePreview = (content: string, maxLength: number = 100): string => {
  if (!content) return '';
  
  // Get the first line or first 100 characters
  const firstLine = content.split('\n')[0];
  if (firstLine.length <= maxLength) {
    return firstLine;
  }
  
  return firstLine.substring(0, maxLength) + '...';
};

// Extract tags from content (words starting with #)
export const extractTags = (content: string): string[] => {
  const tagRegex = /#(\w+)/g;
  const matches = content.match(tagRegex);
  if (!matches) return [];
  
  // Remove the # and return unique tags
  return [...new Set(matches.map(tag => tag.substring(1)))];
};