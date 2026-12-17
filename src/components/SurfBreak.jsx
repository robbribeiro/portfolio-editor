export default function SurfBreak() {
  return <svg x="70" width="880" height="230" viewBox="0 0 880 230">
  <defs>
    <linearGradient id="curl" x1=".14" y1="0" x2=".85" y2=".38">
      <stop stopColor="#4bdfff"/><stop offset=".46" stopColor="#0c9dcc"/><stop offset=".8" stopColor="#026191"/><stop offset="1" stopColor="#004d7c"/>
    </linearGradient>
    <linearGradient id="green" x2=".8" y2=".65">
      <stop stopColor="#13b813"/><stop offset="1" stopColor="#008400"/>
    </linearGradient>
    <clipPath id="surf"><path d="M40 0H870L835 230H5Z"/></clipPath>
    <g id="flower" fill="white">
      <ellipse cy="-8" rx="4" ry="6"/><ellipse cy="-8" rx="4" ry="6" transform="rotate(72)"/>
      <ellipse cy="-8" rx="4" ry="6" transform="rotate(144)"/><ellipse cy="-8" rx="4" ry="6" transform="rotate(216)"/>
      <ellipse cy="-8" rx="4" ry="6" transform="rotate(288)"/>
    </g>
  </defs>
  <g clipPath="url(#surf)">
    <path fill="url(#curl)" d="M0 0H880V230H0Z"/>
    <path fill="#128fb7" d="M0 0H149Q67 36 47 150L0 195Z"/>
    <path fill="#78efff" d="M49 148Q86 39 166 0H205Q131 26 49 148M205 99Q257 22 360-4Q285 23 205 99"/>
    <path fill="#1392b8" d="M254 146Q331 35 454 0H506Q363 32 254 146"/>
    <path fill="#0079a6" d="M404 153Q543 58 606 135Q674 213 484 245L690 227L732 0H615Q435 35 404 153"/>
    <path fill="#24bbef" d="M562 230Q682 100 689 0H880V231Z"/>
    <path fill="#4cd4fa" d="M576 230Q787 80 760 0H880V231ZM601 177Q690 89 700 0H722Q699 105 601 177"/>
    <path fill="#8aebff" d="M601 230Q709 141 751 128L730 147Q797 87 815 52Q752 181 675 230"/>
    <path fill="#108eb9" d="M610 218Q786 67 749 0H721Q763 42 610 218"/>
    <path fill="#fff" stroke="#a3e1ec" strokeWidth="3" d="M-5 109Q23 53 82 73Q129 44 180 87Q219 72 241 103Q284 99 304 122Q377 111 398 158Q456 147 466 230H0Z"/>
    <path fill="#dcffff" d="M41 108Q104 69 151 104Q202 89 241 126Q298 112 321 151Q383 133 421 190L406 230H0Z"/>
    <path fill="#fff" d="M0 208Q55 146 119 175Q146 131 204 159Q253 146 265 182Q313 166 341 206L340 230H0Z"/>
    <path fill="#b5f8ff" d="M60 192Q111 154 144 176Q159 139 203 159Q162 145 148 184Q110 165 60 192M280 128Q315 113 327 152Q339 144 377 154Q347 139 333 145Q318 112 280 128"/>
    <g fill="white">
      <circle cx="122" cy="43" r="6"/><circle cx="96" cy="53" r="3"/><circle cx="184" cy="61" r="4"/><circle cx="706" cy="35" r="3"/><circle cx="689" cy="80" r="4"/>
    </g>
    
    <g transform="translate(507 123) scale(.93) translate(-987 -715)" stroke="#111311" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path fill="#ed7081" d="M675 846Q822 812 1026 761Q1084 742 1100 790Q1088 822 1003 857Z"/>
      <path fill="#ffacb2" stroke="none" d="M753 831L1030 764Q1063 758 1076 769L866 831Z"/>
      <use href="#flower" x="873" y="807" stroke="none"/><use href="#flower" x="978" y="827" stroke="none"/>
      <path fill="#ffbc12" d="M1013 772Q1055 778 1080 776Q1098 777 1078 789L1030 807L1001 804ZM940 776Q912 787 899 802Q893 806 905 822L970 819L976 790Z"/>
      <path fill="#ff8410" d="M1031 786L1066 782L1034 793ZM923 800L968 795L970 803Z"/>
      <path fill="url(#green)" d="M994 660Q1016 607 1044 607Q1084 605 1070 665Q1118 674 1147 652Q1132 682 1067 696Q1049 727 1048 764Q1046 802 1004 794Q949 800 929 773Q909 751 957 704Q904 713 859 679Q906 684 994 660Z"/>
      <path fill="#fff" strokeWidth="1.8" d="M1000 664Q1004 635 1018 628Q1026 623 1030 638Q1046 620 1053 640Q1059 652 1048 670Q1022 687 1029 713Q1041 759 1005 780Q968 805 949 773Q927 736 1000 664Z"/>
      <path fill="#c8cacc" stroke="none" d="M950 770Q979 789 1027 723Q1035 765 994 784Q966 795 950 770"/>
      <path fill="none" strokeWidth="1.6" d="M994 708Q1004 703 1015 707"/>
      <path fill="#111" d="M1018 634l1 7M1037 639l-1 7"/>
      <path fill="#ffbd00" d="M990 645Q1003 630 1042 659Q1038 688 1009 677Q978 661 990 645Z"/>
      <path fill="#ff8c00" d="M990 654Q1018 672 1034 664Q1020 688 990 654Z"/>
      <path fill="none" stroke="#fff5b4" strokeWidth="4" d="M996 646Q1005 641 1015 648"/>
      <path fill="none" stroke="#00480e" d="M957 704L982 690M943 707L961 708"/>
    </g>
  </g>
</svg>;
}
