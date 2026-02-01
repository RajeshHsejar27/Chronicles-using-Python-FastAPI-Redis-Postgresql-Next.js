// 'use client';

// import { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { useSession } from 'next-auth/react';
// import { Button } from './ui/button';
// import { Input } from './ui/input';
// import { Label } from './ui/label';
// import { Textarea } from './ui/textarea';
// import { Switch } from './ui/switch';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
// import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
// import { Save, Eye } from 'lucide-react';
// import ReactMarkdown from 'react-markdown';

// const monthNames = [
//   'January', 'February', 'March', 'April', 'May', 'June',
//   'July', 'August', 'September', 'October', 'November', 'December'
// ];

// const currentYear = new Date().getFullYear();
// const years = Array.from({ length: 20 }, (_, i) => currentYear - i);

// export function ChronicleCreator() {
//   const router = useRouter();
//   const { data: session } = useSession();
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [showPreview, setShowPreview] = useState(false);
  
//   const [formData, setFormData] = useState({
//     title: '',
//     content: '',
//     year: currentYear,
//     month: new Date().getMonth() + 1,
//     is_public: true
//   });

//   // Auto-save functionality
//   useEffect(() => {
//     const saveTimeout = setTimeout(() => {
//       if (formData.title.trim() || formData.content.trim()) {
//         // Save draft to localStorage
//         localStorage.setItem('chronicle_draft', JSON.stringify(formData));
//       }
//     }, 1000);

//     return () => clearTimeout(saveTimeout);
//   }, [formData]);

//   // Load draft on mount
//   useEffect(() => {
//     const draft = localStorage.getItem('chronicle_draft');
//     if (draft) {
//       try {
//         const parsedDraft = JSON.parse(draft);
//         setFormData(parsedDraft);
//       } catch (error) {
//         console.error('Failed to load draft:', error);
//       }
//     }
//   }, []);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
    
//     if (!session) return;

//     setIsSubmitting(true);
    
//     try {
//       const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chronicles`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${session.user?.accessToken}`,
//         },
//         body: JSON.stringify(formData),
//       });

//       if (response.ok) {
//         const chronicle = await response.json();
//         localStorage.removeItem('chronicle_draft');
//         router.push(`/chronicle/${chronicle.id}`);
//       } else {
//         throw new Error('Failed to create chronicle');
//       }
//     } catch (error) {
//       console.error('Error creating chronicle:', error);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const updateField = (field: string, value: any) => {
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

//   if (!session) {
//     return (
//       <div className="text-center py-12">
//         <p className="text-lg text-muted-foreground">
//           Please sign in to create a chronicle
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-4xl mx-auto">
//       <div className="flex justify-between items-center mb-6">
//         <div className="flex space-x-2">
//           <Button
//             type="button"
//             variant={!showPreview ? "default" : "outline"}
//             size="sm"
//             onClick={() => setShowPreview(false)}
//           >
//             <Save className="h-4 w-4 mr-2" />
//             Edit
//           </Button>
//           <Button
//             type="button"
//             variant={showPreview ? "default" : "outline"}
//             size="sm"
//             onClick={() => setShowPreview(true)}
//           >
//             <Eye className="h-4 w-4 mr-2" />
//             Preview
//           </Button>
//         </div>
//       </div>

//       {showPreview ? (
//         <Card>
//           <CardHeader>
//             <CardTitle className="text-2xl font-serif">
//               {formData.title || 'Untitled Chronicle'}
//             </CardTitle>
//             <p className="text-muted-foreground">
//               {monthNames[formData.month - 1]} {formData.year} • {session.user?.name}
//             </p>
//           </CardHeader>
//           <CardContent className="prose max-w-none">
//             <ReactMarkdown>
//               {formData.content || '_No content yet_'}
//             </ReactMarkdown>
//           </CardContent>
//         </Card>
//       ) : (
//         <form onSubmit={handleSubmit} className="space-y-6">
//           <Card>
//             <CardContent className="p-6 space-y-4">
//               <div className="space-y-2">
//                 <Label htmlFor="title">Title</Label>
//                 <Input
//                   id="title"
//                   value={formData.title}
//                   onChange={(e) => updateField('title', e.target.value)}
//                   placeholder="A meaningful title for your chronicle"
//                   required
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="year">Year</Label>
//                   <Select value={formData.year.toString()} onValueChange={(value) => updateField('year', parseInt(value))}>
//                     <SelectTrigger>
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {years.map((year) => (
//                         <SelectItem key={year} value={year.toString()}>
//                           {year}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 <div className="space-y-2">
//                   <Label htmlFor="month">Month</Label>
//                   <Select value={formData.month.toString()} onValueChange={(value) => updateField('month', parseInt(value))}>
//                     <SelectTrigger>
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {monthNames.map((month, index) => (
//                         <SelectItem key={index + 1} value={(index + 1).toString()}>
//                           {month}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>

//               <div className="flex items-center space-x-2">
//                 <Switch
//                   id="is_public"
//                   checked={formData.is_public}
//                   onCheckedChange={(checked) => updateField('is_public', checked)}
//                 />
//                 <Label htmlFor="is_public">
//                   {formData.is_public ? 'Public' : 'Private'}
//                 </Label>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="content">Content</Label>
//                 <Textarea
//                   id="content"
//                   value={formData.content}
//                   onChange={(e) => updateField('content', e.target.value)}
//                   placeholder="Write your chronicle using Markdown..."
//                   className="min-h-[400px] font-mono"
//                   required
//                 />
//                 <p className="text-sm text-muted-foreground">
//                   Supports Markdown formatting. Auto-saves as you type.
//                 </p>
//               </div>
//             </CardContent>
//           </Card>

//           <div className="flex justify-end space-x-2">
//             <Button type="button" variant="outline" onClick={() => router.back()}>
//               Cancel
//             </Button>
//             <Button type="submit" disabled={isSubmitting}>
//               {isSubmitting ? 'Publishing...' : 'Publish Chronicle'}
//             </Button>
//           </div>
//         </form>
//       )}
//     </div>
//   );
// }

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Save, Eye } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const monthNames = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 20 }, (_, i) => currentYear - i);

export function ChronicleCreator() {
  const router = useRouter();
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    year: currentYear,
    month: new Date().getMonth() + 1,
    is_public: true,
  });

  // Auto-save draft
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      if (formData.title.trim() || formData.content.trim()) {
        localStorage.setItem('chronicle_draft', JSON.stringify(formData));
      }
    }, 1000);
    return () => clearTimeout(saveTimeout);
  }, [formData]);

  // Load draft on mount
  useEffect(() => {
    const draft = localStorage.getItem('chronicle_draft');
    if (draft) {
      try {
        setFormData(JSON.parse(draft));
      } catch (err) {
        console.error('Failed to load draft:', err);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/chronicles/`, // note trailing slash
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.user?.accessToken}`, // backend JWT
          },
          body: JSON.stringify(formData),
        }
      );

      if (response.ok) {
        const chronicle = await response.json();
        localStorage.removeItem('chronicle_draft');
        router.push(`/chronicle/${chronicle.id}`);
      } else {
        const errorText = await response.text();
        console.error('Failed to create chronicle:', errorText);
        alert('Failed to create chronicle. Please try again.');
      }
    } catch (err) {
      console.error('Error creating chronicle:', err);
      alert('Unexpected error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (field: string, value: any) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  if (!session) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-muted-foreground">
          Please sign in to create a chronicle
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-2">
          <Button
            type="button"
            variant={!showPreview ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowPreview(false)}
          >
            <Save className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button
            type="button"
            variant={showPreview ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowPreview(true)}
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
        </div>
      </div>

      {showPreview ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-serif">
              {formData.title || 'Untitled Chronicle'}
            </CardTitle>
            <p className="text-muted-foreground">
              {monthNames[formData.month - 1]} {formData.year} • {session.user?.name}
            </p>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <ReactMarkdown>
              {formData.content || '_No content yet_'}
            </ReactMarkdown>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="A meaningful title for your chronicle"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Select
                    value={formData.year.toString()}
                    onValueChange={(val) => updateField('year', parseInt(val))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="month">Month</Label>
                  <Select
                    value={formData.month.toString()}
                    onValueChange={(val) => updateField('month', parseInt(val))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {monthNames.map((month, idx) => (
                        <SelectItem key={idx + 1} value={(idx + 1).toString()}>
                          {month}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_public"
                  checked={formData.is_public}
                  onCheckedChange={(checked) => updateField('is_public', checked)}
                />
                <Label htmlFor="is_public">
                  {formData.is_public ? 'Public' : 'Private'}
                </Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => updateField('content', e.target.value)}
                  placeholder="Write your chronicle using Markdown..."
                  className="min-h-[400px] font-mono"
                  required
                />
                <p className="text-sm text-muted-foreground">
                  Supports Markdown formatting. Auto-saves as you type.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Publishing...' : 'Publish Chronicle'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
