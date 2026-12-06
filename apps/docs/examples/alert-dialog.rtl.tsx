import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  Box,
  Button,
} from "@kushagradhawan/kookie-ui-react";

// The alert follows the direction around its trigger. In a right-to-left region, the keep
// button sits on the right and the text aligns to the right edge. No prop is needed.
export default function Example() {
  return (
    <Box dir="rtl" lang="ar">
      <AlertDialog>
        <AlertDialogTrigger render={<Button emphasis="medium">إزالة عضو…</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>هل تريد إزالة شروتي باتيا؟</AlertDialogTitle>
          <AlertDialogDescription>
            ستفقد الوصول إلى جميع المشاريع في مساحة العمل هذه.
          </AlertDialogDescription>
          <AlertDialogCancel>إبقاء</AlertDialogCancel>
          <AlertDialogAction tone="destructive">إزالة</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </Box>
  );
}
