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
    <Box dir="rtl" lang="he">
      <AlertDialog>
        <AlertDialogTrigger render={<Button emphasis="medium">הסרת חבר…</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>להסיר את שרוטי בהטיה?</AlertDialogTitle>
          <AlertDialogDescription>
            היא תאבד גישה לכל הפרויקטים בסביבת העבודה הזו.
          </AlertDialogDescription>
          <AlertDialogCancel>להשאיר</AlertDialogCancel>
          <AlertDialogAction tone="destructive">הסרה</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </Box>
  );
}
