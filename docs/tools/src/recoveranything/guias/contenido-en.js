// RecoverAnything guides content in ENGLISH (source; output is docs/recoveranything/guides/).
// Same ids and tokens as contenido-es.js. Only claims backed by the product README and docs/evaluacion.md.
module.exports = {
photos: {
  slug: 'recover-deleted-photos',
  title: 'Recover Deleted Photos: Step-by-Step Guide | RecoverAnything',
  desc: 'How to recover deleted photos from a computer, SD card or phone: what to do right now, where to look first and how to rescue them with RecoverAnything, offline.',
  h1: 'How to recover deleted photos from a computer, SD card or phone',
  card: 'Deleted photos',
  cardText: 'From a computer, an SD card or a phone.',
  lead: '<p><strong>Yes, deleted photos can often be recovered</strong>, because deleting a file normally just marks its space as free: the data stays on the disk until something else overwrites it. The less you use the disk after deleting, the better your chances. This guide covers what to do in the first minutes, where to look before using any program, and how to rescue the photos with RecoverAnything.</p>',
  sections: [
    { h2: 'What to do right now', html: `<ol>
<li><strong>Stop using the disk or card.</strong> Taking new photos, copying files or installing programs can overwrite the photos you want back.</li>
<li><strong>Do not format</strong> even if the system offers to, and do not install a recovery program on the same disk.</li>
<li>If the photos were on a camera, <strong>switch it off and take the card out</strong>: you will read it with a card reader.</li>
<li>If the disk makes odd noises or is very slow, stop trying and image it first: RecoverAnything can do it in 4 passes with a resumable map.</li>
</ol>` },
    { h2: 'Check for a backup first (no program needed)', html: `<p>Restoring from a backup is easier and gives you the whole photo. Look here before anything else:</p>
<ul>
<li><strong>Recycle Bin</strong> (Windows) or <strong>Trash</strong> (Mac): right-click the photo, then Restore or Put Back.</li>
<li><strong>iPhone:</strong> Photos, Albums, Recently Deleted (photos stay there about 30 days). <strong>Google Photos:</strong> Trash (up to 60 days if it was backed up). Most Android gallery apps have a trash too.</li>
<li><strong>OneDrive, Dropbox, Google Drive or iCloud Drive:</strong> they keep a recycle bin and previous versions, restored from their websites.</li>
<li><strong>File History or Windows.old</strong> on Windows, and <strong>Time Machine</strong> on a Mac.</li>
</ul>
<p>RecoverAnything includes a search for forgotten backups and warns you about the ones inside the disk you scan.</p>` },
    { h2: 'How to recover deleted photos with RecoverAnything', html: `<ol>
<li><strong>Put the program on another disk.</strong> It is portable: unzip and run, no install. To rescue a disk, run it as administrator (the app offers to restart itself that way).</li>
<li><strong>Connect the card or disk</strong> and go to <em>Recover</em>. Pick it under <em>Source</em>. Disks with a damaged file system show the warning “Don't format it even if the system asks”.</li>
<li><strong>Pick a destination folder on ANOTHER disk</strong> (a USB drive or external disk, for example). The program will not let you save onto the disk you are rescuing.</li>
<li><strong>Tick “Images”</strong> (or “Photos &amp; videos”) and keep the two usual methods on: “Deleted files by name” and “Search by content”. If the card was formatted, also tick “Also in used space (formatted disk)”.</li>
<li>Press <strong>Start recovery</strong>. Scanning writes nothing to the source.</li>
<li>In <em>Results</em> each photo has a status: <em>Verified</em> (complete and correct; photos are fully decoded), <em>Damaged</em> or <em>Partial</em>. Check the preview, tick the ones you want and press <strong>Save ticked</strong>.</li>
</ol>
{{img:results|RecoverAnything results screen with 22 photos found and verified, the list by type and status, and the details panel|Results: each photo, its status and a preview before you save.}}
{{img:recover|RecoverAnything recover screen: source disk, destination folder on another disk, methods and file categories to recover|Pick the source, a destination on another disk and what to look for.}}
<p>Photos found by content do not keep their original name (they get a generated one), and on FAT the first letter of the name is lost when a file is deleted. If a photo comes out damaged, the <em>Repair</em> tab can fix truncated JPEGs.</p>` },
    { h2: 'Phone photos', html: `<p>A modern phone's internal storage is encrypted per file: truly deleted data cannot be recovered by any program. What you can do is read an <strong>iPhone backup</strong> made on your computer (encrypted ones too, with their password), the Android gallery trash over USB, thumbnails and WhatsApp files. A microSD card is handled like any other card, with a reader.</p>` },
    { h2: 'Limits: when it cannot be done', html: `<ul>
<li><strong>Overwritten photos:</strong> if another file already occupies those blocks, the original is gone. The program marks it as Damaged and says why.</li>
<li><strong>SSD with TRIM:</strong> the SSD really erases free blocks and no program brings them back. RecoverAnything detects whether the source is an SSD and whether its free space is zeroed, and tells you.</li>
<li><strong>Shuffled fragments:</strong> for now only 2-piece JPEGs are reassembled.</li>
</ul>
<p>Nobody can promise 100%: the program shows what can be recovered and in what state before you save anything.</p>` },
  ],
  faq: [
    ['Can I recover deleted photos from an SD card?', 'Yes, as long as nothing has been written over them. Take the card out, stop taking pictures and scan it with a card reader. If you formatted it, do not format it again or use it until you have tried.'],
    ['Can I recover deleted phone photos without a backup?', 'Almost never. A modern phone\'s internal storage is encrypted and truly deleted data cannot be recovered. Check Recently Deleted or the gallery trash first, then backups on your computer or in the cloud.'],
    ['Will the photos keep their original names?', 'If the file system still has the record, yes. Photos found only by content come out with a generated name.'],
    ['Does it write anything to my disk or card?', 'No. The source is opened read-only and the program refuses to save onto the same disk.'],
  ],
  related: ['sd', 'bin', 'win'],
},

sd: {
  slug: 'recover-formatted-usb-or-sd-card',
  title: 'Recover Files from a Formatted USB or SD Card',
  desc: 'You formatted a USB drive or SD card by mistake. When photos and files can be recovered, what not to do and how to rescue them step by step with RecoverAnything.',
  h1: 'How to recover files from a formatted USB drive or SD card',
  card: 'Formatted USB or SD',
  cardText: 'A drive or card formatted by mistake.',
  lead: '<p><strong>A quick format does not erase your data: it erases the index</strong> that says where each file is. That is why photos and documents can often be recovered from a formatted USB drive or SD card, though usually without their names. The conditions: nothing new has been written on top, and the format was not a full one.</p>',
  sections: [
    { h2: 'What to do right now', html: `<ol>
<li><strong>Do not copy anything to the drive</strong> or take pictures with that card. Every new file can overwrite what you are looking for.</li>
<li><strong>Do not format again</strong>, not even “to test”. If Windows or the camera ask you to format, say no.</li>
<li>Disconnect it safely and work with a card reader or the USB drive directly.</li>
<li>Get a <strong>different disk</strong> with free space ready: that is where you will save what is recovered.</li>
</ol>` },
    { h2: 'Quick or full format: what decides it', html: `<ul>
<li><strong>Quick format</strong> (the usual one, and the default checkbox in Windows): the data is still there. Chances are good if nothing was written afterwards.</li>
<li><strong>Full format on Windows</strong> (“Quick format” unticked): since Windows Vista it writes zeros over the whole disk, and there is nothing left to recover.</li>
<li><strong>Formatted in a camera or phone:</strong> normally quick, but it depends on the device. It is safe to try, because scanning does not modify the card.</li>
</ul>
<p>Most USB sticks and SD cards do not receive TRIM commands, unlike many SSDs, so they usually keep their data better than an SSD after deleting.</p>` },
    { h2: 'Step by step with RecoverAnything', html: `<ol>
<li>Unzip the program <strong>on another disk</strong> (not on the formatted drive) and run it as administrator.</li>
<li>Connect the drive and go to <em>Recover</em>. Pick it under <em>Source</em>.</li>
<li>Choose a <em>Destination</em> folder on another disk.</li>
<li>Under <em>Methods</em> keep “Deleted files by name” and “Search by content” on, and <strong>tick “Also in used space (formatted disk)”</strong>. Pick the categories (for example “Photos &amp; videos” or “Documents”).</li>
<li>Press <em>Start recovery</em>. After a quick format the program recovers names from the file-system leftovers when they exist, and searches the rest by content (116 formats).</li>
<li>In <em>Results</em>, filter by “Verified”, look at the previews and save the ticked ones to the other disk.</li>
</ol>
{{img:recover|RecoverAnything recover screen with an SD card as the source, the method Also in used space (formatted disk) and the file categories|For a formatted disk, turn on “Also in used space”.}}
<p>If the drive disconnects mid-scan, the program detects it; and if a search is cancelled, the next one into the same folder resumes where it stopped.</p>` },
    { h2: 'What to expect and limits', html: `<ul>
<li>What is found only by content <strong>does not keep its name or folder</strong>: it comes out sorted by format (Images/jpg, Documents/pdf…).</li>
<li>Large files may be fragmented; only 2-piece JPEGs are reassembled.</li>
<li>If you wrote a lot after formatting, part of the files will be gone; the program marks them as damaged.</li>
</ul>` },
  ],
  faq: [
    ['Can files be recovered from a formatted SD card?', 'Usually yes after a quick format, if nothing was written afterwards. After a full format on Windows, no.'],
    ['Will it recover file and folder names?', 'Sometimes: after a quick format, names come from file-system leftovers. What is found only by content gets a generated name.'],
    ['Can I save the recovered files on the same USB drive?', 'No. Always save them on another disk; the program does not let you use the one you are rescuing.'],
    ['Should I try a free program or take it to a technician?', 'Scanning modifies nothing, so trying is safe. If the device is physically broken (nothing recognizes it), a specialist service is the better choice.'],
  ],
  related: ['raw', 'photos', 'win'],
},

raw: {
  slug: 'disk-asks-to-format-raw',
  title: 'Windows Asks to Format the Disk or USB (RAW): What to Do',
  desc: '“You need to format the disk”: do not format. What RAW means, how to avoid losing files and how to recover them from a disk, USB or SD with RecoverAnything.',
  h1: 'Windows asks me to format the disk or USB drive (RAW): what to do without losing files',
  card: 'Asks to format / RAW',
  cardText: 'Says “you need to format the disk” or shows as RAW.',
  lead: '<p><strong>Press Cancel: do not format.</strong> If Windows says “You need to format the disk before you can use it” or the disk shows as RAW, it almost always means the file system is damaged, or that it comes from a Mac or Linux. Formatting would wipe the file index and make rescuing your files much harder.</p>',
  sections: [
    { h2: 'Why it happens', html: `<ul>
<li>The file system got damaged (power cut, unplugging without ejecting, a disk fault or a virus).</li>
<li>The partition was deleted or resized.</li>
<li>The disk uses a format Windows cannot read (APFS, ext4…).</li>
<li>The disk or its cable is failing. If it makes noises or is very slow, do not keep trying: image it first.</li>
</ul>` },
    { h2: 'What to do, in order', html: `<ol>
<li><strong>Cancel</strong> the format prompt. On a Mac, for “Initialize…” press Ignore.</li>
<li><strong>Do not run CHKDSK (or “repair the disk”) before recovering:</strong> it can rewrite file-system structures. Rescue first, repair afterwards.</li>
<li>Try another port or cable. Sometimes that is all it is.</li>
<li>Rescue the files <strong>to another disk</strong> with a read-only program, and only then repair or format the original.</li>
</ol>` },
    { h2: 'Step by step with RecoverAnything', html: `<ol>
<li>Run the program from <strong>another disk</strong>, as administrator.</li>
<li>Under <em>Recover</em> you will see the disk with the warning <strong>“Don't format it even if the system asks”</strong>: that is how the program flags disks with a damaged file system.</li>
<li>Select it, pick a destination folder on another disk and the categories you want.</li>
<li>Keep “Deleted files by name” and “Search by content” on. The program finds lost partitions by their boot sector (or its backup) and searches by content what has no name left. If the disk will not open, “Include non-deleted files” also pulls out what is still there.</li>
<li>Press <em>Start recovery</em>, review <em>Results</em> and save the ticked files.</li>
</ol>
{{img:home|RecoverAnything home screen with detected disks and the actions: recover everything, deleted files by name, formatted or damaged disk and repair files|Home: “Formatted or damaged disk” searches by content even when no file system is left.}}
<p>If the disk fails physically, the program checks its SMART health before starting and can make an image in 4 passes with a resumable map, so you work on the copy instead of stressing the disk.</p>` },
    { h2: 'Limits', html: `<ul>
<li>BitLocker is detected but not decrypted.</li>
<li>Severely damaged disks may need a specialist lab.</li>
<li>By content, names and folders are not kept.</li>
</ul>` },
  ],
  faq: [
    ['What do I do if Windows asks me to format the disk?', 'Press Cancel. It usually means the file system is damaged (RAW) and formatting would wipe the file index. Rescue what you can to another disk first.'],
    ['What does it mean when a disk shows as RAW?', 'That Windows does not recognize its file system. The data is usually still there; what is missing is the index that describes it.'],
    ['Can I fix it with CHKDSK?', 'It may work, but it rewrites disk structures. If the files matter, recover first and repair after.'],
    ['Does it work on Mac or Linux disks?', 'Yes: it reads APFS, HFS+, ext4, XFS and Btrfs, as well as NTFS, FAT and exFAT.'],
  ],
  related: ['sd', 'win', 'photos'],
},

bin: {
  slug: 'recover-emptied-recycle-bin',
  title: 'Recover Files After Emptying the Recycle Bin (Windows, Mac)',
  desc: 'You emptied the Recycle Bin and need a file back. How to restore it from backups or the cloud, and when RecoverAnything can recover the original from the disk.',
  h1: 'How to recover files from the Recycle Bin after emptying it',
  card: 'Emptied Recycle Bin',
  cardText: 'You emptied it and need a file.',
  lead: '<p><strong>Emptying the Recycle Bin does not make the file vanish at once</strong>: the system marks its space as free and the content stays on the disk until something else overwrites it. That is why it can sometimes be recovered; on an SSD with TRIM, it cannot. This guide goes from the easiest option to the hardest.</p>',
  sections: [
    { h2: 'First: stop using the disk', html: `<p>Close programs and stop downloading or copying. If it is your system disk, it is already writing (the system, the browser…): act as soon as possible, ideally from another computer or a bootable USB.</p>` },
    { h2: 'Before any program: backups and the cloud', html: `<ul>
<li><strong>Windows:</strong> right-click the folder where the file was, Properties, <em>Previous Versions</em> (available if File History or restore points exist). Also check File History and the Windows.old folder.</li>
<li><strong>Mac:</strong> open Time Machine (it also keeps local snapshots) and browse to the folder.</li>
<li><strong>OneDrive, Dropbox, Google Drive, iCloud Drive:</strong> each has its own recycle bin on its website, usually 30 days (93 for OneDrive work accounts).</li>
<li><strong>Shift + Delete, external disks and USB drives:</strong> these files skip the Windows Recycle Bin. Treat them like any deletion: follow the {{g:win|guide to recover deleted files on Windows}}.</li>
</ul>` },
    { h2: 'Recovering with RecoverAnything', html: `<ol>
<li>Run the program from another disk, as administrator.</li>
<li>Under <em>Recover</em> pick the disk the bin was on and a destination folder on <strong>another disk</strong>.</li>
<li>Keep “Deleted files by name” on: on NTFS it brings back Recycle Bin items with their <strong>original path</strong> and, using the system journals, more file names. Add “Search by content” for whatever lost its name.</li>
<li>Press <em>Start recovery</em>, review <em>Results</em> (search by name, format or path) and save the ticked files.</li>
</ol>
{{img:results|RecoverAnything results with a list of recovered files, their Verified status and the details panel showing method, size and SHA-256|Search by name and check the status before saving.}}
<p>It also reads Windows shadow copies (VSS, “previous versions”): a file overwritten later can come back whole from the snapshot.</p>` },
    { h2: 'Limits', html: `<ul>
<li><strong>SSD with TRIM:</strong> after emptying the bin the SSD usually erases the blocks for real; the program detects it and warns you.</li>
<li><strong>Overwritten:</strong> if the space was reused, the file comes out Damaged.</li>
<li><strong>Modern Mac:</strong> on the internal SSD of a Mac with a T2 chip or Apple silicon, data is hardware-encrypted and free space is discarded: recovering from the internal disk is usually not feasible.</li>
</ul>` },
  ],
  faq: [
    ['Can I recover files from the Recycle Bin after emptying it?', 'Sometimes: if the disk is not an SSD with TRIM and nothing was written over it. Check backups, previous versions and the cloud first.'],
    ['What if I deleted with Shift + Delete?', 'It is the same as a normal deletion: the file skipped the bin, but its data may still be on the disk.'],
    ['Can I recover a Mac\'s Trash?', 'Look at Time Machine first. On the internal SSD of a modern Mac it is very unlikely; on external disks and cards it can work.'],
    ['Do file names survive?', 'On NTFS, usually yes if the record was not reused. What is found by content has a generated name.'],
  ],
  related: ['win', 'mac', 'photos'],
},

win: {
  slug: 'recover-deleted-files-windows',
  title: 'Recover Deleted Files on Windows 10 and 11: Guide',
  desc: 'Deleted files on Windows: where to look first (Recycle Bin, previous versions, OneDrive) and how to recover them from NTFS, FAT and exFAT with RecoverAnything.',
  h1: 'How to recover deleted files on Windows 10 and Windows 11',
  card: 'Windows',
  cardText: 'Deleted on Windows 10 and 11.',
  lead: '<p><strong>Files deleted on Windows can often be recovered</strong>, but order matters: the easy options first (Recycle Bin, previous versions, the cloud) and then a program that reads the disk. The sooner the better, because Windows keeps writing to the disk while you use it.</p>',
  sections: [
    { h2: 'What to do now', html: `<ul>
<li>Stop installing programs and saving files to that disk.</li>
<li>If it is the system disk, use the computer as little as possible. The best moment to recover is before you keep working.</li>
<li>Do not install the recovery program on the same disk: put it on another one (a USB drive, for example).</li>
</ul>` },
    { h2: 'Where to look first', html: `<ol>
<li><strong>Recycle Bin:</strong> right-click the file, <em>Restore</em>.</li>
<li><strong>Previous Versions:</strong> right-click the folder, <em>Properties</em>, <em>Previous Versions</em> tab (on Windows 11, “Show more options” if needed).</li>
<li><strong>File History</strong> (if you had it on) and the <strong>Windows.old</strong> folder left after a big update.</li>
<li><strong>OneDrive:</strong> its web recycle bin (30 days; 93 for work or school accounts). Same for Dropbox, Google Drive…</li>
</ol>
<p>Microsoft also offers “Windows File Recovery”, a free command-line tool. This guide uses a program with a graphical interface.</p>` },
    { h2: 'With RecoverAnything on Windows', html: `<ol>
<li>Unzip the program on another disk and run it as administrator (accept when it offers to restart that way).</li>
<li>Under <em>Recover</em>, pick the drive (for example C: or an external drive letter) and a folder on another disk.</li>
<li>Tick the categories and keep “Deleted files by name” (NTFS, FAT12/16/32, exFAT) and “Search by content” on.</li>
<li>Press <em>Start recovery</em>. Deleted files come back with their name and folder when the system still holds the record; the rest comes out by content.</li>
<li>In <em>Results</em>, filter by “Verified” and save what you need.</li>
</ol>
{{img:recover|RecoverAnything recover screen on Windows with the disk list, the destination and the file categories|Recover: source, a destination on another disk and what to look for.}}
<p>It also brings back Recycle Bin items with their original path, and reads Windows shadow copies (VSS).</p>` },
    { h2: 'Limits worth knowing', html: `<ul>
<li><strong>SSD and TRIM:</strong> Windows sends TRIM when deleting on an SSD and the SSD may empty the free blocks. If so, no program can recover it.</li>
<li><strong>The more you use the disk, the less you recover.</strong></li>
<li>BitLocker is detected but not decrypted.</li>
</ul>` },
    { h2: 'So it does not happen again', html: `<ul>
<li>Turn on <strong>File History</strong> with an external disk, or use OneDrive or another cloud with versioning.</li>
<li>Keep a second copy outside the computer of anything you cannot lose. A backup you have never tried to restore is not a reliable backup.</li>
<li>Before “cleaning” or formatting a disk, double-check which drive it is.</li>
</ul>` },
  ],
  faq: [
    ['Can permanently deleted files be recovered on Windows?', 'Often yes, if the space was not reused and it is not an SSD with TRIM. Try backups and previous versions first.'],
    ['Does it work with NTFS, FAT and exFAT drives?', 'Yes: it recovers names and folders on NTFS, FAT12/16/32 and exFAT, and searches by content in any other case.'],
    ['Do I need to run it as administrator?', 'To read disks directly, yes. Disk images work without it.'],
    ['Is it safe? Does it write to my disk?', 'It does not write to the source. It opens it read-only and refuses to save onto the same disk.'],
  ],
  related: ['bin', 'raw', 'mac'],
},

mac: {
  slug: 'recover-deleted-files-mac',
  title: 'Recover Deleted Files on Mac: Time Machine and More',
  desc: 'Deleted files on a Mac: Trash, Time Machine, iCloud, and when external disks, USB drives or SD cards can be recovered with RecoverAnything, offline.',
  h1: 'How to recover deleted files on a Mac (macOS)',
  card: 'Mac',
  cardText: 'Deleted on macOS, external disks and SD.',
  lead: '<p><strong>On a Mac the most reliable route is usually a backup</strong>, not a recovery program: the Trash, Time Machine or iCloud. And there is an important limit: on the internal SSD of a modern Mac, truly deleted data is almost never recoverable. Recovery does make sense for external disks, USB drives and SD cards.</p>',
  sections: [
    { h2: 'First, check these', html: `<ol>
<li><strong>Trash:</strong> right-click the file and choose Put Back.</li>
<li><strong>Time Machine:</strong> open Time Machine, go to the folder where it was and press Restore. It also keeps local snapshots on the Mac itself.</li>
<li><strong>iCloud Drive:</strong> on icloud.com, Drive, Recently Deleted (up to 30 days). <strong>Photos:</strong> the Recently Deleted album (30 days).</li>
<li>Dropbox, Google Drive and OneDrive: their web recycle bin.</li>
</ol>` },
    { h2: 'What can and cannot be recovered on a Mac', html: `<ul>
<li><strong>External disk, USB drive or SD card</strong> (APFS, HFS+, exFAT, FAT): worth trying.</li>
<li><strong>Internal SSD with a T2 chip or Apple silicon:</strong> data is hardware-encrypted and free space is discarded; recovering a deletion from the internal disk is usually not feasible. RecoverAnything detects whether the source is an SSD and whether its free space is zeroed, and warns you so you do not get your hopes up.</li>
<li>If the Mac will not start, look at Time Machine options or a specialist service.</li>
</ul>` },
    { h2: 'With RecoverAnything on macOS', html: `<ol>
<li>Use the macOS (universal) version <strong>from another disk</strong>. The first time: right-click the app and choose <em>Open</em>.</li>
<li>Run it as administrator (it offers to restart that way) and connect the disk or card. If the Mac asks to “Initialize…”, press <strong>Ignore</strong>.</li>
<li>Under <em>Recover</em>, pick the disk (it shows as <code>disk4</code>, for example) and a destination folder on another disk.</li>
<li>Keep “Deleted files by name” (HFS+, APFS) and “Search by content” on. Press <em>Start recovery</em>.</li>
<li>In <em>Results</em>, review and save the ticked files.</li>
</ol>
{{img:home|RecoverAnything home screen with detected disks and quick actions|The home screen: recover everything, deleted files by name, damaged disks or repair.}}
<p>It also opens DMG disk images and finds Pages, Numbers, Keynote, plist and other Mac formats by content.</p>` },
    { h2: 'So it does not happen again', html: `<ul>
<li>Connect a disk to <strong>Time Machine</strong>: it is the simplest backup on a Mac, and it keeps previous versions.</li>
<li>Turn on iCloud Drive “Desktop &amp; Documents” only if you understand that a deletion syncs to all your devices; its bin keeps files 30 days.</li>
<li>Keep a second copy outside the Mac of anything you cannot lose, and try restoring it once in a while.</li>
</ul>` },
  ],
  faq: [
    ['Can I recover a Mac\'s Trash after emptying it?', 'Look at Time Machine and iCloud first. On the internal SSD of a modern Mac it is very unlikely; on external disks and cards it can work.'],
    ['Does it work on an Apple silicon Mac?', 'The program reads external disks and cards. The encrypted internal disk of these Macs is the hardest case, and truly deleted data usually cannot be recovered.'],
    ['What do I do if the Mac asks me to initialize a disk?', 'Press Ignore and do not initialize it: initializing erases the disk index.'],
    ['Does it read Windows disks from the Mac?', 'Yes: NTFS, FAT and exFAT, as well as APFS, HFS+, ext4, XFS and Btrfs.'],
  ],
  related: ['bin', 'win', 'photos'],
},

photorec: {
  slug: 'photorec-alternative',
  title: 'PhotoRec Alternative: Comparison on Public Forensic Images',
  desc: 'RecoverAnything vs PhotoRec 7.1 measured on public forensic images (NIST and Digital Corpora), with where each one wins and the limits of the test.',
  h1: 'PhotoRec alternative: what tests on public forensic images show',
  card: 'PhotoRec alternative',
  cardText: 'A measured comparison, with its limits.',
  lead: '<p>PhotoRec is a well-known, free, open-source tool that <strong>carves files by their content</strong>. RecoverAnything does that too, but it also reads file-system metadata to bring back deleted files with their names and folders. This page summarizes a comparison the author measured on public forensic images, <strong>including where PhotoRec wins</strong>.</p>',
  sections: [
    { h2: 'What was measured', html: `<p>Three public sets with known ground truth: the <em>nps-2009-canon2</em> camera SD card from Digital Corpora, the 30 <em>File Carving</em> images from NIST CFReDS, and the 78 <em>Deleted File Recovery</em> images from NIST. A file counts as recovered only if it comes out <strong>byte for byte identical</strong>. Same check for both tools (RecoverAnything 0.1.0 and PhotoRec 7.1).</p>
<div class="tblw"><table class="tbl"><thead><tr><th>Set</th><th>Recoverable</th><th>RecoverAnything</th><th>PhotoRec 7.1</th><th>False positives (RA / PhotoRec)</th></tr></thead><tbody>
<tr><td>Digital Corpora nps-2009-canon2 (SD card, FAT)</td><td class="n">37</td><td class="n">35 (94.6 %)</td><td class="n">31 (83.8 %)</td><td class="n">4 / 0</td></tr>
<tr><td>NIST CFReDS File Carving (30 images)</td><td class="n">150</td><td class="n">84 (56.0 %)</td><td class="n">65 (43.3 %)</td><td class="n">8 / 75</td></tr>
<tr><td>NIST CFReDS Deleted File Recovery (78 images)</td><td class="n">527</td><td class="n">397 (75.3 %)</td><td class="n">0 (0.0 %)</td><td class="n">150 / 65</td></tr>
</tbody></table></div>` },
    { h2: 'How to read the numbers', html: `<ul>
<li>The last set tests <strong>recovery by file-system metadata</strong>. PhotoRec, a carver, is not designed for that: the 0 is not a flaw, it is a different kind of tool.</li>
<li><strong>PhotoRec still wins some cases</strong> in the carving set, such as chained nested videos (6 of 6 versus 4 of 6 in that category).</li>
<li>Neither tool reassembles shuffled or braided fragments (0 of 60).</li>
<li>RecoverAnything produces more false positives on the deleted-files set (150 versus 65), and labels each file Verified, Damaged or Partial so you know.</li>
<li>Measured by the author, on small images. <strong>Your results will vary with your disk.</strong></li>
</ul>` },
    { h2: 'When to use each', html: `<ul>
<li><strong>RecoverAnything:</strong> if you want names and folders, a graphical interface, a check on every file and warnings (TRIM, overwritten data). It is read-only and never writes to the source disk. It is currently in “coming very soon” mode: it cannot be downloaded yet.</li>
<li><strong>PhotoRec:</strong> free, command-line, long established in content carving, with cases where it wins. If you already use it and it works for you, keep going.</li>
</ul>
<p>We have not compared RecoverAnything with other programs (Recuva, Disk Drill, EaseUS…), so we make no claims about them.</p>` },
    { h2: 'Meanwhile', html: `<p>Whatever the tool, the essentials are the same: stop using the disk, do not format, and save what you recover on another disk. See our guides on {{g:photos|deleted photos}} and {{g:sd|formatted USB drives and SD cards}}.</p>` },
  ],
  faq: [
    ['Is RecoverAnything better than PhotoRec?', 'In the public tests it recovered more exact files in all three sets, but PhotoRec wins in specific cases and the tests are small. We do not present it as “better” in general.'],
    ['Why does PhotoRec score 0 on the deleted-files set?', 'Because those tests measure recovery by file-system metadata, which a carver is not designed for.'],
    ['Is it compared with Recuva, Disk Drill or EaseUS?', 'No. We only measured against PhotoRec and make no claims about other tools.'],
    ['Where is the full evaluation?', 'In the program\'s repository (docs/evaluacion.md), with the method and scripts.'],
  ],
  related: ['photos', 'sd', 'raw'],
},
};
