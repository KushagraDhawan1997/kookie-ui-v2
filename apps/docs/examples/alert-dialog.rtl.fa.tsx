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
    <Box dir="rtl" lang="fa">
      <AlertDialog>
        <AlertDialogTrigger render={<Button emphasis="medium">حذف عضو…</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>شروتی باتیا حذف شود؟</AlertDialogTitle>
          <AlertDialogDescription>
            او دسترسی به همهٔ پروژه‌های این فضای کاری را از دست می‌دهد.
          </AlertDialogDescription>
          <AlertDialogCancel>نگه داشتن</AlertDialogCancel>
          <AlertDialogAction tone="destructive">حذف</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </Box>
  );
}
